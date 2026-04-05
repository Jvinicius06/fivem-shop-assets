# Integracao Discord

> Bot Discord, slash commands, notificacoes, roles e sistema de tickets.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Setup do Bot](#setup-do-bot)
- [Slash Commands](#slash-commands)
- [Automacoes e Eventos](#automacoes-e-eventos)
- [Role Management](#role-management)
- [Account Linking](#account-linking)
- [Sistema de Tickets](#sistema-de-tickets)
- [Hosting](#hosting)

---

## Visao Geral

Uma unica Discord Application serve dois propositos:
1. **OAuth2** -- Login na web store via Discord
2. **Bot** -- Gerenciamento de licencas, notificacoes e suporte no servidor Discord

O bot roda no servidor Discord oficial da loja e interage diretamente com o Firestore via Firebase Admin SDK.

---

## Setup do Bot

### Discord Developer Portal

```
Application: "Loja FiveM"
├── OAuth2
│   ├── Client ID: {DISCORD_CLIENT_ID}
│   ├── Client Secret: {DISCORD_CLIENT_SECRET}
│   ├── Redirect URI: https://{domain}/api/auth/discord/callback
│   └── Scopes: identify, email, guilds.join
│
├── Bot
│   ├── Token: {DISCORD_BOT_TOKEN}
│   ├── Privileged Intents:
│   │   ├── GUILD_MEMBERS (required)
│   │   ├── GUILD_MESSAGES (for tickets)
│   │   └── DIRECT_MESSAGES (for DMs)
│   └── Permissions: Manage Roles, Manage Channels, Send Messages,
│       Embed Links, Read Message History, Add Reactions
│
└── Installation: Bot adicionado ao servidor da loja
```

### Estrutura do Servidor Discord

```
Loja FiveM (Discord Server)
├── # Canais Publicos
│   ├── #boas-vindas
��   ├── #anuncios
│   ├── #updates            (novas versoes de scripts)
│   ├── #showcase            (demonstracoes)
│   └── #chat-geral
│
├── # Canais de Compra
│   ├── #purchase-log        (log automatico de compras)
│   └── #license-log         (log de ativacoes -- admin only)
│
├── # Suporte (visivel por role)
│   ├── #suporte-geral
│   ├── #advanced-garage     (por script, visivel por compradores)
│   ├── #mdt-policial
│   └── ...
│
├── # Tickets (categoria)
│   └── ticket-player-001    (canais temporarios)
│
├── # Admin
│   ├── #admin-logs
│   └── #admin-chat
│
└── Roles
    ├── @Admin
    ├── @Support
    ├── @Customer              (qualquer comprador)
    ├── @Advanced Garage       (comprou este script)
    ├── @MDT Policial          (comprou este script)
    └── ...
```

---

## Slash Commands

### Commands do Cliente

| Comando | Descricao | Exemplo |
|---------|-----------|---------|
| `/license check [key]` | Ver status da licenca | `/license check LIC-ADVG-abc123` |
| `/license list` | Listar todas as suas licencas | `/license list` |
| `/license activate <key> <cfx> <ip>` | Ativar licenca em servidor | `/license activate LIC-ADVG-abc123 cfxk_xxx 185.220.10.45:30120` |
| `/license deactivate <key> <ip>` | Desativar servidor | `/license deactivate LIC-ADVG-abc123 185.220.10.45:30120` |
| `/license transfer <key> <@user>` | Transferir licenca | `/license transfer LIC-ADVG-abc123 @Player2` |
| `/purchase <script>` | Ver info + link da loja | `/purchase advanced-garage` |
| `/ticket create <assunto>` | Abrir ticket de suporte | `/ticket create Bug na garagem` |
| `/ticket close` | Fechar ticket atual | `/ticket close` |
| `/link-account` | Vincular conta Discord a loja | `/link-account` |
| `/redeem <code>` | Resgatar codigo/cupom | `/redeem GIFT-XXXX` |

### Commands do Admin

| Comando | Descricao |
|---------|-----------|
| `/admin license revoke <key> [motivo]` | Revogar licenca |
| `/admin license generate <script> <@user> [tipo]` | Gerar licenca manual |
| `/admin customer info <@user>` | Ver dados do cliente |
| `/admin customer ban <@user> <motivo>` | Banir cliente |
| `/admin announce <mensagem>` | Anuncio no #anuncios |

### Exemplo de Resposta: `/license check`

```
+-----------------------------------------------+
|  License: LIC-ADVG-****c3d4                    |
|  Script: Advanced Garage System                |
|  Status: ACTIVE                                |
|  Type: per_account (3 servers max)             |
|  Servers: 1/3 active                           |
|                                                |
|  Activations:                                  |
|  - 185.220.10.45:30120 (Meu RP Server)        |
|    Last seen: 2h ago | v2.1.0                  |
|                                                |
|  Expires: Never (lifetime)                     |
|  Created: 01/03/2026                           |
+-----------------------------------------------+
```

---

## Automacoes e Eventos

### On Purchase (compra concluida)

**Canal #purchase-log:**
```
+-----------------------------------------------+
|  Nova Compra!                                  |
|                                                |
|  Cliente: @Player                              |
|  Script: Advanced Garage System                |
|  Valor: R$ 29,99                               |
|  Metodo: PIX (MercadoPago)                     |
|  Pedido: #ORD-20260405-001                     |
|                                                |
|  Timestamp: 05/04/2026 14:30 BRT              |
+-----------------------------------------------+
```

**DM para o comprador:**
```
Ola! Sua compra foi confirmada!

Script: Advanced Garage System
License Key: LIC-ADVG-a1b2c3d4e5f6g7h8

Proximos passos:
1. Configure seu GitHub: https://lojafivem.com/dashboard/settings
2. Clone o repo: git clone https://github.com/loja-fivem-scripts/advanced-garage.git
3. Copie config.lua.example para config.lua
4. No server.cfg: set lojafivem_license_key "sua-chave"
5. Ative a licenca: /license activate LIC-ADVG-... <cfx_key> <ip:porta>

Precisa de ajuda? Use /ticket create no nosso Discord!
```

### On License Activation

**Canal #license-log (admin only):**
```
License activated
Key: LIC-ADVG-****c3d4
Server: 185.220.10.45:30120 (Meu RP Server)
User: @Player (discord_123456789)
```

### On Script Update

**Canal #updates:**
```
+-----------------------------------------------+
|  Advanced Garage System v2.2.0                 |
|                                                |
|  Changelog:                                    |
|  - Add: suporte QBox framework                 |
|  - Fix: duplicacao de veiculos ao sair         |
|  - Fix: UI nao fechando com ESC                |
|                                                |
|  Para atualizar:                               |
|  cd resources/advanced-garage && git pull       |
|                                                |
|  @Advanced Garage                              |
+-----------------------------------------------+
```

**DM para cada comprador:**
```
Nova versao do Advanced Garage System: v2.2.0

Para atualizar: git pull origin main

Changelog: [link para loja]
```

### On Subscription Expiring

**DM 7 dias antes:**
```
Sua licenca do Advanced Garage expira em 7 dias (12/04/2026).
Renove em: https://lojafivem.com/dashboard/licenses
```

**DM 1 dia antes:**
```
URGENTE: Sua licenca do Advanced Garage expira AMANHA.
Renove agora para nao perder acesso: https://lojafivem.com/dashboard/licenses
```

### On Suspicious Activity

**DM ao dono da licenca:**
```
Alerta de seguranca: sua licenca LIC-ADVG-****c3d4 foi usada
de um IP nao registrado (45.67.89.10).

Se nao foi voce, entre em contato imediatamente via /ticket create.
```

---

## Role Management

### Atribuicao Automatica

| Evento | Role Adicionada | Canal Liberado |
|--------|----------------|----------------|
| Primeira compra qualquer | `@Customer` | #suporte-geral |
| Compra script X | `@Script X` | #script-x (suporte) |
| Subscription ativa | `@Subscriber` | #subscriber-chat |

### Remocao Automatica

| Evento | Role Removida |
|--------|--------------|
| Licenca expirada (pos-grace) | `@Script X` |
| Licenca revogada | `@Script X` + `@Customer` (se sem outras licencas) |
| Subscription cancelada | `@Subscriber` |
| Ban | Todas as roles |

### Configuracao por Produto

```
Firestore: products/{scriptId}
├── discordRoleId: "111222333444555666"     // Role @Script X
└── discordChannelId: "222333444555666777"  // Canal #script-x
```

### Implementacao

```typescript
// services/discord-service.ts
export async function assignProductRole(
  discordId: string,
  product: Product,
): Promise<void> {
  const guild = await client.guilds.fetch(GUILD_ID);
  const member = await guild.members.fetch(discordId);

  // Role do produto
  if (product.discordRoleId) {
    await member.roles.add(product.discordRoleId);
  }

  // Role @Customer (se ainda nao tem)
  const customerRoleId = CUSTOMER_ROLE_ID;
  if (!member.roles.cache.has(customerRoleId)) {
    await member.roles.add(customerRoleId);
  }
}
```

---

## Account Linking

### Fluxo

```
[Discord]                    [Bot]                     [Web Store]            [Firestore]
    |                          |                           |                      |
    | /link-account            |                           |                      |
    |------------------------->|                           |                      |
    |                          |                           |                      |
    |                          |-- Gerar codigo unico      |                      |
    |                          |   (6 chars, expira 10min) |                      |
    |                          |                           |                      |
    |  DM: "Acesse este link   |                           |                      |
    |  para vincular sua       |                           |                      |
    |  conta:"                 |                           |                      |
    |  https://lojafivem.com/  |                           |                      |
    |  link?code=ABC123        |                           |                      |
    |<-------------------------|                           |                      |
    |                          |                           |                      |
    |-- Click no link -------->|                           |                      |
    |                          |                           |                      |
    |                          |          [Login na loja se necessario]            |
    |                          |                           |                      |
    |                          |                           |-- Verify code        |
    |                          |                           |-- Write discord_id   |
    |                          |                           |   to users/{uid} --->|
    |                          |                           |-- Write firebase_uid |
    |                          |                           |   to discordLinks -->|
    |                          |                           |                      |
    |  DM: "Conta vinculada    |                           |                      |
    |  com sucesso!"           |                           |                      |
    |<-------------------------|                           |                      |
```

---

## Sistema de Tickets

### Criar Ticket

```
/ticket create Bug na garagem - veiculos sumindo

Bot:
[1] Cria canal #ticket-player-001 na categoria Tickets
[2] Permissoes: apenas @Player + @Support + @Admin podem ver
[3] Mensagem inicial no canal:

+-----------------------------------------------+
|  Ticket #001                                   |
|  Autor: @Player                                |
|  Assunto: Bug na garagem - veiculos sumindo    |
|  Script: (nao especificado)                    |
|                                                |
|  Por favor descreva o problema em detalhes.    |
|  Um membro do suporte respondera em breve.     |
|                                                |
|  Para fechar: /ticket close                    |
+-----------------------------------------------+

[4] Criar ticket doc no Firestore
[5] Notificar #admin-logs
```

### Sincronizacao Bidirecional

Mensagens no canal Discord <-> Firestore `tickets/{id}/messages`

Admins podem responder via:
- Canal Discord (bot salva no Firestore)
- Admin Dashboard web (Cloud Function envia no Discord)

### Fechar Ticket

```
/ticket close

Bot:
[1] Atualizar ticket.status = 'closed' no Firestore
[2] Enviar mensagem de fechamento no canal
[3] Aguardar 24h, depois deletar o canal
[4] Transcript salvo no Firestore (mensagens permanecem)
```

---

## Hosting

### Por que Cloud Run (nao Cloud Functions)?

Discord.js requer **WebSocket persistente** para receber eventos em tempo real. Cloud Functions:
- Timeout maximo: 9 minutos (insufficient)
- Cold start: conexao WebSocket reinicia a cada invocacao
- Nao projetado para processos long-running

### Cloud Run Config

```yaml
# Dockerfile para o bot
FROM node:22-slim
WORKDIR /app
COPY packages/discord-bot/package*.json ./
RUN npm ci --production
COPY packages/discord-bot/dist ./dist
CMD ["node", "dist/index.js"]

# Cloud Run config
min-instances: 1          # Always-on (sem cold start)
max-instances: 1          # Single instance (bot Discord requer)
memory: 256Mi
cpu: 0.5
region: southamerica-east1
```

**Custo estimado:** ~$5-10/mes com min-instances: 1

### Alternativas

| Opcao | Custo | Complexidade |
|-------|-------|-------------|
| Cloud Run (recomendado) | ~$8/mes | Baixa |
| Railway | ~$5/mes | Muito baixa |
| Fly.io | ~$3/mes | Baixa |
| VPS (Hetzner/OVH) | ~$4/mes | Media |

---

## Rate Limits do Discord

A Discord API tem limites que precisamos respeitar:

| Recurso | Limite |
|---------|--------|
| Global | 50 req/segundo |
| Canais (criar) | 10/10min por guild |
| DMs | 5/segundo |
| Role add/remove | Deduplicate com batch |

### Mitigacao

Para notificacoes em massa (ex: update de script com 500 compradores):

```typescript
// Usar Cloud Tasks para enfileirar DMs
// 1 DM por segundo = 500 DMs em ~8 minutos

async function notifyAllHolders(scriptId: string, message: string) {
  const licenses = await db
    .collection('licenses')
    .where('scriptId', '==', scriptId)
    .where('status', '==', 'active')
    .get();

  const uniqueUsers = new Set(licenses.docs.map(d => d.data().ownerUid));

  let delay = 0;
  for (const uid of uniqueUsers) {
    const user = await db.doc(`users/${uid}`).get();
    const discordId = user.data()?.discordId;
    if (!discordId) continue;

    // Agendar com delay incrementado
    await enqueueDiscordDM(discordId, message, delay);
    delay += 1000; // 1 segundo entre cada DM
  }
}
```

---

## Docs Relacionados

- [AUTHENTICATION.md](./AUTHENTICATION.md) -- Discord OAuth flow
- [LICENSING.md](./LICENSING.md) -- Commands de licenca
- [API.md](./API.md) -- Webhook do Discord
- [GIT_SYNC.md](./GIT_SYNC.md) -- Notificacoes de update
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- Deploy do bot no Cloud Run
