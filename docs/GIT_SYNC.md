# Sistema de Atualizacao via Git

> Como scripts sao distribuidos e atualizados via repositorios Git privados.

---

## Sumario

- [Conceito](#conceito)
- [Arquitetura](#arquitetura)
- [Repositorio por Script](#repositorio-por-script)
- [Fluxo de Provisioning](#fluxo-de-provisioning)
- [Fluxo de Atualizacao](#fluxo-de-atualizacao)
- [Revogacao de Acesso](#revogacao-de-acesso)
- [Download Proxy com Watermark](#download-proxy-com-watermark)
- [Preservacao de Config](#preservacao-de-config)
- [GitHub App](#github-app)
- [Experiencia do Cliente](#experiencia-do-cliente)
- [Alternativa: Gitea Self-Hosted](#alternativa-gitea-self-hosted)

---

## Conceito

Em vez do modelo tradicional de "baixar ZIP da loja a cada update", os clientes fazem `git pull` para receber atualizacoes. Isso oferece:

- **Atualizacoes incrementais** -- apenas o diff, nao o script inteiro
- **Historico de versoes** -- cliente pode voltar a versao anterior
- **Familiaridade** -- git e ferramenta padrao de desenvolvimento
- **Automacao possivel** -- scripts de auto-update no servidor

---

## Arquitetura

```
+----------+     +----------------+     +------------------+     +------------+
| Cliente  | --> | Web Dashboard  | --> | Cloud Function   | --> | GitHub API |
| (browser)|     | (React SPA)      |     | /me/git-access   |     | (org repos)|
|          |     |                |     |                  |     |            |
+----------+     +----------------+     +------------------+     +------------+
                                              |
                                              v
+----------+     +--------------------------------------------------+
| Cliente  | --> | github.com/loja-fivem-scripts/advanced-garage    |
| (git cli)|     | (private repo, read-only collaborator)           |
+----------+     +--------------------------------------------------+
```

---

## Repositorio por Script

Cada script tem seu proprio repositorio privado na GitHub Organization.

### Estrutura do Repo

```
advanced-garage/
├── fxmanifest.lua             # Manifesto FiveM
├── config.lua.example         # Template de configuracao
├── client/
│   ├── main.lua
│   └── nui/                   # HTML/CSS/JS da NUI
├── server/
│   ├── main.lua
│   └── commands.lua
├── shared/
│   └── config.lua             # Constantes compartilhadas
├── sql/
│   ├── install.sql            # Schema inicial
│   └── migrations/
│       ├── 001_add_column.sql
│       └── 002_fix_index.sql
├── .lojafivem/
│   └── loader.lua             # License validation (NAO MODIFICAR)
├── .gitignore
├── LICENSE                    # Licenca comercial
├── README.md                  # Guia de instalacao
└── CHANGELOG.md               # Historico de versoes
```

### .gitignore do Repo

```gitignore
# Config do cliente (nao sobrescrever em updates)
config.lua

# Cache de licenca
.license_cache

# Arquivos temporarios
*.log
*.tmp
```

---

## Fluxo de Provisioning

### Quando uma compra e concluida:

```
[Stripe Webhook] --> [Cloud Function: onOrderPaid]
        |
        v
[1] Criar licenca no Firestore
        |
        v
[2] Verificar user.githubUsername
        |
        +-- TEM username
        |       |
        |       v
        |   [3] GitHub API: adicionar como collaborator (pull access)
        |       POST /repos/{org}/{repo}/collaborators/{username}
        |       permission: "pull"  (read-only)
        |       |
        |       v
        |   [4] GitHub envia convite ao usuario (email)
        |
        +-- NAO TEM username
                |
                v
            [3] Marcar como "pending_git_setup"
                no Firestore (license.gitAccessStatus = 'pending')
                |
                v
            [4] Dashboard mostra banner: "Configure seu GitHub username
                para receber atualizacoes via git"
```

### Cloud Function de Provisioning

```typescript
// services/git-service.ts
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({ auth: GITHUB_APP_TOKEN });

export async function grantGitAccess(
  githubUsername: string,
  repoName: string,
): Promise<void> {
  await octokit.repos.addCollaborator({
    owner: GITHUB_ORG,
    repo: repoName,
    username: githubUsername,
    permission: 'pull', // Read-only
  });
}

export async function revokeGitAccess(
  githubUsername: string,
  repoName: string,
): Promise<void> {
  try {
    await octokit.repos.removeCollaborator({
      owner: GITHUB_ORG,
      repo: repoName,
      username: githubUsername,
    });
  } catch (error) {
    // 404 = ja nao era collaborator (idempotente)
    if (error.status !== 404) throw error;
  }
}
```

---

## Fluxo de Atualizacao

### Quando o admin publica uma nova versao:

```
[Admin Dashboard]
    |
    v
POST /admin/scripts/:id/release
    {version: "2.2.0", changelog: "..."}
    |
    v
[Cloud Function]
    |
    +-- [1] Admin ja fez push/merge no repo GitHub
    |       (o release e uma tag no repo, nao upload de ZIP)
    |
    +-- [2] Criar tag via GitHub API
    |       POST /repos/{org}/{repo}/git/refs
    |       ref: "refs/tags/v2.2.0"
    |
    +-- [3] Atualizar Firestore
    |       products/{id}.version = "2.2.0"
    |       products/{id}/versions/v2.2.0 = { changelog, ... }
    |
    +-- [4] Notificar compradores
    |       Query: licenses where scriptId == id AND status == 'active'
    |       Para cada holder:
    |           - Discord DM via bot: "Nova versao 2.2.0! git pull para atualizar"
    |           - Post no canal #updates do Discord
    |
    v
[Clientes fazem git pull]
```

### Workflow do Admin

```bash
# 1. Desenvolver no repo do script
cd scripts/advanced-garage
git add .
git commit -m "feat: add QBox support"

# 2. Push para o repo (direto ou via PR)
git push origin main

# 3. No dashboard da loja: "Publicar versao 2.2.0"
#    Preenche changelog e clica publicar
#    --> Cloud Function cria tag + notifica
```

---

## Revogacao de Acesso

### Automatica (scheduled function)

Roda diariamente para sincronizar acesso git com status das licencas:

```typescript
// triggers/license-expiry-job.ts (scheduled: every 24 hours)

export const licenseExpiryJob = onSchedule('every 24 hours', async () => {
  // 1. Buscar licencas que expiraram
  const expiredLicenses = await db
    .collection('licenses')
    .where('status', '==', 'active')
    .where('expiresAt', '<', Timestamp.now())
    .get();

  for (const doc of expiredLicenses.docs) {
    const license = doc.data();

    // 2. Verificar grace period
    if (isWithinGrace(license)) continue;

    // 3. Atualizar status
    await doc.ref.update({ status: 'expired' });

    // 4. Revogar git access
    const user = await db.doc(`users/${license.ownerUid}`).get();
    const product = await db.doc(`products/${license.scriptId}`).get();

    if (user.data()?.githubUsername && product.data()?.gitRepoName) {
      await revokeGitAccess(
        user.data()!.githubUsername,
        product.data()!.gitRepoName,
      );
    }

    // 5. Remover role Discord
    // 6. Enviar DM de aviso
  }
});
```

### Imediata (revogacao admin)

Quando admin revoga licenca via dashboard ou bot:
1. Update license status para `revoked`
2. Revogar git access imediatamente
3. Remover roles Discord
4. DM ao cliente

---

## Download Proxy com Watermark

Para clientes que preferem download direto (sem git):

```
[Cliente]                    [Cloud Function]              [GitHub API]
    |                             |                            |
    |-- GET /me/downloads/       |                            |
    |   advanced-garage?v=2.1.0  |                            |
    |                             |                            |
    |                             |-- Verify license           |
    |                             |-- Verify version exists    |
    |                             |                            |
    |                             |-- Fetch release asset ---->|
    |                             |<-- ZIP binary -------------|
    |                             |                            |
    |                             |-- Inject watermark         |
    |                             |   (canary token unico      |
    |                             |    por licenca)             |
    |                             |                            |
    |                             |-- Upload para Storage      |
    |                             |   (URL assinada, 5min TTL) |
    |                             |                            |
    |<-- { downloadUrl } --------|                            |
    |                             |                            |
    |-- GET downloadUrl (Storage) |                            |
    |<-- ZIP watermarked          |                            |
```

### Watermark Injection

```typescript
// services/watermark-service.ts
export async function injectWatermark(
  zipBuffer: Buffer,
  licenseId: string,
  canaryToken: string,
): Promise<Buffer> {
  // 1. Extrair ZIP
  // 2. Encontrar CANARY_SLOT em arquivos obfuscados
  // 3. Substituir por token unico encriptado
  // 4. Recompactar ZIP
  // 5. Salvar hash no Firestore
  return watermarkedZip;
}
```

---

## Preservacao de Config

### Problema

Quando o cliente faz `git pull`, o `config.lua` dele (com customizacoes) pode ser sobrescrito.

### Solucao

1. Repo contem `config.lua.example` (tracked)
2. `config.lua` esta no `.gitignore` (nao tracked)
3. Na primeira instalacao, cliente copia: `cp config.lua.example config.lua`
4. Updates nunca tocam no `config.lua` do cliente

### README de cada script

```markdown
## Instalacao

1. Clone o repositorio:
   ```bash
   git clone https://github.com/loja-fivem-scripts/advanced-garage.git
   ```

2. Copie o arquivo de configuracao:
   ```bash
   cd advanced-garage
   cp config.lua.example config.lua
   ```

3. Edite `config.lua` com suas configuracoes.

4. Adicione ao `server.cfg`:
   ```
   ensure advanced-garage
   set lojafivem_license_key "LIC-ADVG-sua-chave-aqui"
   ```

## Atualizacao

```bash
cd resources/advanced-garage
git pull origin main
```

Suas configuracoes em `config.lua` NAO serao afetadas.
Se houver novas opcoes, verifique `config.lua.example`.
```

---

## GitHub App

### Por que GitHub App (nao PAT)?

| Aspecto | Personal Access Token | GitHub App |
|---------|----------------------|------------|
| Duracao | Ate 1 ano (ou indefinido) | Token de 1 hora (auto-rotate) |
| Escopo | Vinculado a um usuario | Vinculado a uma instalacao |
| Revogacao | Revogar afeta tudo do usuario | Granular por instalacao |
| Rate limit | 5000/hora compartilhado | 5000/hora dedicado |
| Risco | Se vazar, acesso a tudo do usuario | Se vazar, escopo limitado |

### Configuracao

1. Criar GitHub App na org
2. Permissoes: `Repository: Read & Write`, `Members: Read & Write`
3. Instalar no org com acesso aos repos de scripts
4. Armazenar App ID, Private Key e Installation ID como Firebase Secrets

```typescript
// services/github.ts
import { createAppAuth } from '@octokit/auth-app';
import { Octokit } from '@octokit/rest';

export async function getOctokit(): Promise<Octokit> {
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: GITHUB_APP_ID.value(),
      privateKey: GITHUB_PRIVATE_KEY.value(),
      installationId: GITHUB_INSTALLATION_ID.value(),
    },
  });
}
```

---

## Experiencia do Cliente

### Primeiro Acesso

```
1. Compra script na loja
2. Recebe DM no Discord com license key
3. Configura githubUsername no dashboard (se ainda nao fez)
4. Aceita convite de collaborator no GitHub (email/notificacao)
5. git clone https://github.com/loja-fivem-scripts/advanced-garage.git
6. Copia config.lua.example -> config.lua, edita
7. Adiciona ensure + set no server.cfg
8. Inicia o servidor
```

### Atualizacao

```
1. Recebe DM no Discord: "Nova versao 2.2.0 disponivel!"
2. cd resources/advanced-garage && git pull
3. Verifica changelog para novas configs em config.lua.example
4. restart advanced-garage no console do server
```

---

## Alternativa: Gitea Self-Hosted

Se a GitHub Organization atingir limites (improvavel no free tier, mas planejado):

| Aspecto | GitHub Org | Gitea Self-Hosted |
|---------|-----------|-------------------|
| Custo | Gratis | ~$10/mes (Cloud Run) |
| Repos privados | Ilimitados | Ilimitados |
| Collaborators | Ilimitados | Ilimitados |
| API rate limit | 5000/hora | Sem limite |
| Manutencao | Zero | Voce gerencia |
| UX para clientes | Familiar | Precisa criar conta |
| Uptime | 99.9% (GitHub) | Sua responsabilidade |

**Recomendacao:** Comecar com GitHub. Migrar para Gitea apenas se necessario.

---

## Docs Relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Onde o Git Sync se encaixa
- [LICENSING.md](./LICENSING.md) -- Watermarks e canary tokens
- [DISCORD.md](./DISCORD.md) -- Notificacoes de update
- [API.md](./API.md) -- Endpoints /me/git-access e /me/downloads
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- GitHub App secrets
