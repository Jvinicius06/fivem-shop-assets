# Autenticacao

> Fluxos de autenticacao, autorizacao e seguranca da Loja FiveM.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Discord OAuth2 (Primario)](#discord-oauth2-primario)
- [Email/Password (Fallback)](#emailpassword-fallback)
- [Validacao de Licenca (Server-to-Server)](#validacao-de-licenca-server-to-server)
- [GitHub (Git Access)](#github-git-access)
- [RBAC (Role-Based Access Control)](#rbac)
- [Seguranca](#seguranca)

---

## Visao Geral

A plataforma tem 3 contextos de autenticacao distintos:

| Contexto | Metodo | Quem usa |
|----------|--------|----------|
| Web App (loja/dashboard) | Discord OAuth2 -> Firebase Custom Token | Clientes e admins |
| Web App (fallback) | Email/Password Firebase Auth | Clientes sem Discord |
| Validacao de licenca | License key + CFX + IP (sem Firebase Auth) | Servidores FiveM |
| Git access | GitHub username como collaborator | Clientes com compras |

---

## Discord OAuth2 (Primario)

### Por que Discord?

100% dos clientes FiveM ja tem conta Discord. Usar Discord como auth primario elimina friccao e permite integracao direta com o bot e roles.

### Fluxo Completo

```
[Browser]                  [React SPA]           [Cloud Function]        [Discord API]       [Firebase Auth]
    |                           |                        |                      |                     |
    |-- Click "Login Discord"-->|                        |                      |                     |
    |                           |                        |                      |                     |
    |                           |-- GET /auth/discord --->|                      |                     |
    |                           |                        |-- Generate state     |                     |
    |                           |                        |   (CSRF token)       |                     |
    |                           |                        |-- Set httpOnly       |                     |
    |                           |                        |   cookie (state)     |                     |
    |                           |                        |-- Build OAuth URL    |                     |
    |  <-- 302 Redirect --------|<--- redirect URL ------|                      |                     |
    |      to Discord           |                        |                      |                     |
    |                           |                        |                      |                     |
    |-- User authorizes ------->|                        |                      |                     |
    |   on Discord              |                        |                      |                     |
    |                           |                        |                      |                     |
    |<-- Discord redirects -----|                        |                      |                     |
    |   to callback URL         |                        |                      |                     |
    |   ?code=ABC&state=XYZ     |                        |                      |                     |
    |                           |                        |                      |                     |
    |-- GET /auth/discord/cb -->|                        |                      |                     |
    |   ?code=ABC&state=XYZ     |-- Forward to CF ------>|                      |                     |
    |                           |                        |-- Verify state       |                     |
    |                           |                        |   matches cookie     |                     |
    |                           |                        |                      |                     |
    |                           |                        |-- POST /oauth2/token>|                     |
    |                           |                        |<-- access_token -----|                     |
    |                           |                        |                      |                     |
    |                           |                        |-- GET /users/@me --->|                     |
    |                           |                        |<-- {id, username,    |                     |
    |                           |                        |     email, avatar} --|                     |
    |                           |                        |                      |                     |
    |                           |                        |-- Upsert user in Firestore                 |
    |                           |                        |-- Upsert discordLinks/{discordId}           |
    |                           |                        |                      |                     |
    |                           |                        |-- createCustomToken(uid, {role, discordId})>|
    |                           |                        |<-- customToken ------|---------------------|
    |                           |                        |                      |                     |
    |<-- {customToken, user} ---|<--- response ----------|                      |                     |
    |                           |                        |                      |                     |
    |-- signInWithCustomToken(token) ------------------------------------------------->               |
    |<-- Firebase session (ID token) --------------------------------------------------|              |
    |                           |                        |                      |                     |
```

### Discord OAuth Config

```
Authorization URL: https://discord.com/api/oauth2/authorize
Token URL:         https://discord.com/api/oauth2/token
User Info URL:     https://discord.com/api/users/@me

Scopes: identify email guilds.join

Redirect URI: https://{domain}/api/auth/discord/callback
```

### Implementacao (Cloud Function)

```typescript
// Passo 1: Iniciar OAuth
export async function initiateDiscordAuth(req: Request, res: Response) {
  const state = crypto.randomBytes(32).toString('hex');

  // Salvar state em httpOnly cookie (CSRF protection)
  res.cookie('oauth_state', state, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 600_000, // 10 minutos
  });

  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'identify email guilds.join',
    state,
  });

  res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
}

// Passo 2: Callback
export async function handleDiscordCallback(req: Request, res: Response) {
  const { code, state } = req.query;
  const savedState = req.cookies.oauth_state;

  // Verificar CSRF
  if (!state || state !== savedState) {
    throw new AppError('INVALID_STATE', 'CSRF validation failed', 403);
  }

  // Trocar code por access_token
  const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      client_secret: DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code: code as string,
      redirect_uri: REDIRECT_URI,
    }),
  });
  const { access_token } = await tokenResponse.json();

  // Buscar dados do usuario
  const userResponse = await fetch('https://discord.com/api/users/@me', {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  const discordUser = await userResponse.json();

  // Upsert no Firestore
  const uid = `discord_${discordUser.id}`;
  await db.doc(`users/${uid}`).set({
    email: discordUser.email,
    displayName: discordUser.global_name || discordUser.username,
    avatarUrl: discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
      : null,
    discordId: discordUser.id,
    discordUsername: discordUser.username,
    role: 'customer', // default
    lastLoginAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  // Reverse lookup
  await db.doc(`discordLinks/${discordUser.id}`).set({
    firebaseUid: uid,
    linkedAt: FieldValue.serverTimestamp(),
  });

  // Criar custom token com claims
  const userDoc = await db.doc(`users/${uid}`).get();
  const role = userDoc.data()?.role || 'customer';

  const customToken = await auth.createCustomToken(uid, {
    role,
    discordId: discordUser.id,
  });

  // Retornar token para o frontend
  res.json({ customToken, user: userDoc.data() });
}
```

### Frontend (React SPA)

```typescript
// Apos receber o customToken do callback:
import { signInWithCustomToken } from 'firebase/auth';
import { auth } from './lib/firebase';

const credential = await signInWithCustomToken(auth, customToken);
// Firebase session ativa -- ID token disponivel para requests autenticados
```

---

## Email/Password (Fallback)

Para clientes sem Discord (raro, mas possivel):

1. Registro via `createUserWithEmailAndPassword()`
2. Verificacao de email (Firebase built-in)
3. Login via `signInWithEmailAndPassword()`
4. Trigger `onUserCreate` cria o doc em `users/{uid}` com `role: 'customer'`

Estes usuarios nao tem acesso automatico ao Discord bot e precisam linkar manualmente via `/link-account` no Discord.

---

## Validacao de Licenca (Server-to-Server)

Este fluxo **nao usa Firebase Auth**. E um endpoint publico com autenticacao por license key.

```
POST /api/v1/validate
Content-Type: application/json

{
  "licenseKey": "LIC-ADVG-a1b2c3d4e5f6g7h8",
  "cfxLicense": "cfxk_xxxxxxxxxxxxxxxxxxxx_xxxxxx",
  "serverIp": "185.220.10.45:30120",
  "resourceName": "advanced-garage"
}
```

### Motivo: sem Firebase Auth

- Servidores FiveM nao tem Firebase SDK (Lua).
- A validacao deve ser um simples HTTP POST.
- Latencia critica (sub-100ms target).
- Sem overhead de token management.

### Seguranca sem Auth

- **License key** atua como credencial (64 bits de entropia).
- **Rate limiting** por IP (60 req/min) e por license key (200 req/dia).
- **Binding verification** -- key deve estar ativada para aquele CFX + IP.
- **HMAC signature** na response previne tampering.
- **Nonce** no request previne replay attacks.

Ver [LICENSING.md](./LICENSING.md) para o fluxo completo de validacao.

---

## GitHub (Git Access)

### Vinculacao

1. Cliente preenche `githubUsername` nas configuracoes do dashboard.
2. Validacao: Cloud Function verifica se o username existe via GitHub API.
3. Salva em `users/{uid}.githubUsername`.

### Grant de Acesso

Ao concluir uma compra:

```typescript
// services/git-service.ts
async function grantAccess(githubUsername: string, repoName: string) {
  await octokit.repos.addCollaborator({
    owner: GITHUB_ORG,
    repo: repoName,
    username: githubUsername,
    permission: 'pull', // Read-only
  });
}
```

### Revogacao

Na expiracao/revogacao de licenca:

```typescript
async function revokeAccess(githubUsername: string, repoName: string) {
  await octokit.repos.removeCollaborator({
    owner: GITHUB_ORG,
    repo: repoName,
    username: githubUsername,
  });
}
```

---

## RBAC

### Roles

| Role | Descricao | Acesso |
|------|-----------|--------|
| `customer` | Cliente padrao | Loja, dashboard, licencas proprias |
| `admin` | Administrador | Tudo acima + painel admin, gerenciar licencas/scripts |
| `superadmin` | Super admin | Tudo acima + gerenciar admins, configuracoes criticas |

### Implementacao

Roles sao armazenadas em dois lugares:

1. **Firestore** -- `users/{uid}.role` (fonte da verdade)
2. **Firebase Custom Claims** -- `auth.token.role` (para verificacao rapida em security rules e middleware)

### Sincronizacao

Quando o role muda no Firestore, um trigger atualiza os custom claims:

```typescript
// triggers/on-user-update.ts
export const onUserUpdate = onDocumentUpdated('users/{uid}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();

  if (before?.role !== after?.role) {
    await auth.setCustomUserClaims(event.params.uid, {
      role: after?.role,
      discordId: after?.discordId,
    });
  }
});
```

### Middleware (Cloud Functions)

```typescript
// middleware/auth.ts
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// middleware/admin.ts
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.role || !['admin', 'superadmin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}
```

### Firestore Security Rules

```javascript
function isAdmin() {
  return request.auth != null
    && request.auth.token.role in ['admin', 'superadmin'];
}
```

---

## Seguranca

### CSRF Protection (Discord OAuth)

- **State parameter** -- random de 32 bytes, armazenado em httpOnly cookie.
- Verificado no callback: state do query param deve igualar o cookie.
- Cookie expira em 10 minutos.
- `sameSite: 'lax'` previne envio em cross-origin requests.

### Token Security

- **Firebase ID tokens** expiram em 1 hora (refresh automatico pelo SDK).
- **Custom claims** sao refreshadas no proximo token refresh apos alteracao.
- **Discord access tokens** nao sao armazenados -- usados apenas no callback para buscar dados.

### Brute Force Prevention

| Endpoint | Rate Limit | Janela |
|----------|-----------|--------|
| `/auth/discord` | 10 req | 1 min / IP |
| `/auth/discord/callback` | 10 req | 1 min / IP |
| `/validate` | 60 req | 1 min / IP |
| Failed validations | 5 falhas | 15 min / IP (block 1h) |

### Checklist de Seguranca

- [ ] Discord client secret nunca exposto no frontend
- [ ] CSRF state em httpOnly cookie, verificado no callback
- [ ] Redirect URI whitelistada no Discord Developer Portal
- [ ] Custom claims sincronizadas com Firestore via trigger
- [ ] License keys armazenadas como HMAC-SHA256 hash
- [ ] Rate limiting em todos os endpoints de auth
- [ ] Firestore security rules testadas com emulator
- [ ] HTTPS obrigatorio em todos os endpoints

---

## Docs Relacionados

- [LICENSING.md](./LICENSING.md) -- Fluxo detalhado de validacao de licenca
- [DISCORD.md](./DISCORD.md) -- Bot commands e account linking
- [API.md](./API.md) -- Endpoints de autenticacao
- [DATABASE.md](./DATABASE.md) -- Schema de users, discordLinks, custom claims
- [GIT_SYNC.md](./GIT_SYNC.md) -- Grant/revoke de acesso GitHub
