# GitHub Secrets & Variables

Configuracao de todos os secrets e variaveis necessarios no repositorio GitHub para que os workflows de CI/CD funcionem corretamente.

> Acesse em: **Settings > Secrets and variables > Actions**

---

## Sumario

- [Secrets do CI/CD (GitHub Actions)](#secrets-do-cicd-github-actions)
- [Secrets do Firebase (Cloud Functions)](#secrets-do-firebase-cloud-functions)
- [Como configurar](#como-configurar)

---

## Secrets do CI/CD (GitHub Actions)

Estes secrets sao usados diretamente pelos workflows em `.github/workflows/`.

| Secret | Workflow | Obrigatorio | Descricao |
|--------|----------|-------------|-----------|
| `FIREBASE_TOKEN` | `deploy-firebase.yml` | Sim | Token de autenticacao do Firebase CLI. Gerado via `firebase login:ci`. |
| `BOT_DEPLOY_WEBHOOK_URL` | `deploy-bot.yml` | Sim (para o bot) | URL do endpoint webhook na VPS que recebe o gatilho de deploy. |
| `BOT_DEPLOY_WEBHOOK_SECRET` | `deploy-bot.yml` | Sim (para o bot) | Token Bearer para autenticar a requisicao ao webhook da VPS. |

### Como gerar o FIREBASE_TOKEN

```bash
firebase login:ci
```

Copie o token exibido no terminal e salve como secret `FIREBASE_TOKEN`.

### Como configurar o webhook da VPS

Na VPS, expor um endpoint HTTP que:
1. Valide o header `Authorization: Bearer <BOT_DEPLOY_WEBHOOK_SECRET>`
2. Execute o script de deploy do bot (ex.: `git pull && npm ci && pm2 restart discord-bot`)

O `BOT_DEPLOY_WEBHOOK_SECRET` deve ser uma string aleatoria forte (ex.: `openssl rand -hex 32`). Salve o mesmo valor tanto na VPS quanto como secret no GitHub.

---

## Secrets do Firebase (Cloud Functions)

Estes secrets **nao ficam no GitHub** — sao gerenciados pelo Firebase Secret Manager e configurados diretamente no projeto Firebase via CLI. Os workflows de deploy os referenciam automaticamente durante a execucao das Cloud Functions.

### Configurar via Firebase CLI

```bash
# Staging
firebase use staging
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
firebase functions:secrets:set MERCADOPAGO_ACCESS_TOKEN
firebase functions:secrets:set MERCADOPAGO_WEBHOOK_SECRET
firebase functions:secrets:set DISCORD_CLIENT_SECRET
firebase functions:secrets:set DISCORD_BOT_TOKEN
firebase functions:secrets:set GITHUB_APP_ID
firebase functions:secrets:set GITHUB_PRIVATE_KEY
firebase functions:secrets:set GITHUB_INSTALLATION_ID
firebase functions:secrets:set LICENSE_HMAC_SECRET
firebase functions:secrets:set TEBEX_PUBLIC_TOKEN
firebase functions:secrets:set TEBEX_PRIVATE_KEY
firebase functions:secrets:set TEBEX_WEBHOOK_SECRET

# Production
firebase use production
# Repetir todos os comandos acima com valores de producao
```

### Tabela de todos os secrets do Firebase

| Secret | Ambiente | Descricao |
|--------|----------|-----------|
| `STRIPE_SECRET_KEY` | staging + prod | Chave secreta Stripe (`sk_test_...` para staging, `sk_live_...` para prod) |
| `STRIPE_WEBHOOK_SECRET` | staging + prod | Secret para validar webhooks do Stripe (`whsec_...`) |
| `MERCADOPAGO_ACCESS_TOKEN` | staging + prod | Token de acesso MercadoPago (`TEST-...` para staging) |
| `MERCADOPAGO_WEBHOOK_SECRET` | staging + prod | Secret para validar webhooks do MercadoPago |
| `DISCORD_CLIENT_SECRET` | staging + prod | OAuth2 client secret da aplicacao Discord |
| `DISCORD_BOT_TOKEN` | staging + prod | Token do bot Discord |
| `GITHUB_APP_ID` | staging + prod | ID numerico da GitHub App |
| `GITHUB_PRIVATE_KEY` | staging + prod | Private key PEM da GitHub App (incluir o conteudo completo) |
| `GITHUB_INSTALLATION_ID` | staging + prod | ID da instalacao da GitHub App na org |
| `LICENSE_HMAC_SECRET` | staging + prod | Secret para assinatura HMAC das license keys (string aleatoria, min 32 chars) |
| `TEBEX_PUBLIC_TOKEN` | staging + prod | Token publico da Tebex Headless API |
| `TEBEX_PRIVATE_KEY` | staging + prod | Chave privada da Tebex Headless API |
| `TEBEX_WEBHOOK_SECRET` | staging + prod | Secret para validar webhooks da Tebex |

### Variaveis de ambiente (nao secretas) das Cloud Functions

Configuradas via `defineString()` no codigo — nao precisam de secrets, sao passadas como variaveis de ambiente normais no `firebase.json` ou via CLI:

| Variavel | Staging | Production |
|----------|---------|------------|
| `DISCORD_GUILD_ID` | ID do servidor Discord de teste | ID do servidor Discord de producao |
| `DISCORD_CUSTOMER_ROLE_ID` | ID da role @Customer (staging) | ID da role @Customer (prod) |
| `GITHUB_ORG` | `loja-fivem-scripts` | `loja-fivem-scripts` |
| `APP_URL` | `https://staging.lojafivem.com` | `https://lojafivem.com` |

---

## Variaveis de ambiente na VPS (Discord Bot)

O bot roda em uma VPS — as variaveis de ambiente sao configuradas diretamente la (ex.: arquivo `.env` ou variaveis de sistema via `pm2`, `systemd`, ou similar).

| Variavel | Descricao |
|----------|-----------|
| `DISCORD_BOT_TOKEN` | Token do bot Discord |
| `DISCORD_GUILD_ID` | ID do servidor Discord |
| `DISCORD_CUSTOMER_ROLE_ID` | ID da role @Customer |
| `FIREBASE_SERVICE_ACCOUNT` | JSON da Service Account para acesso ao Firestore |
| `APP_URL` | URL base da aplicacao |

---

## Checklist de Configuracao

### GitHub (Settings > Secrets and variables > Actions)

- [ ] `FIREBASE_TOKEN` — gerado via `firebase login:ci`
- [ ] `BOT_DEPLOY_WEBHOOK_URL` — URL do webhook na VPS
- [ ] `BOT_DEPLOY_WEBHOOK_SECRET` — token Bearer para autenticar o webhook (gerado via `openssl rand -hex 32`)

### GitHub Environments (Settings > Environments)

- [ ] Criar environment `staging` — restrito a branch `staging`
- [ ] Criar environment `production` — restrito a branch `master` e tags `bot-v*`, aprovacao recomendada

### Firebase Secret Manager — Staging (`loja-fivem-staging`)

- [ ] `STRIPE_SECRET_KEY`
- [ ] `STRIPE_WEBHOOK_SECRET`
- [ ] `MERCADOPAGO_ACCESS_TOKEN`
- [ ] `MERCADOPAGO_WEBHOOK_SECRET`
- [ ] `DISCORD_CLIENT_SECRET`
- [ ] `DISCORD_BOT_TOKEN`
- [ ] `GITHUB_APP_ID`
- [ ] `GITHUB_PRIVATE_KEY`
- [ ] `GITHUB_INSTALLATION_ID`
- [ ] `LICENSE_HMAC_SECRET`
- [ ] `TEBEX_PUBLIC_TOKEN`
- [ ] `TEBEX_PRIVATE_KEY`
- [ ] `TEBEX_WEBHOOK_SECRET`

### Firebase Secret Manager — Production (`loja-fivem-prod`)

- [ ] `STRIPE_SECRET_KEY`
- [ ] `STRIPE_WEBHOOK_SECRET`
- [ ] `MERCADOPAGO_ACCESS_TOKEN`
- [ ] `MERCADOPAGO_WEBHOOK_SECRET`
- [ ] `DISCORD_CLIENT_SECRET`
- [ ] `DISCORD_BOT_TOKEN`
- [ ] `GITHUB_APP_ID`
- [ ] `GITHUB_PRIVATE_KEY`
- [ ] `GITHUB_INSTALLATION_ID`
- [ ] `LICENSE_HMAC_SECRET`
- [ ] `TEBEX_PUBLIC_TOKEN`
- [ ] `TEBEX_PRIVATE_KEY`
- [ ] `TEBEX_WEBHOOK_SECRET`

### VPS — Discord Bot

- [ ] Configurar variaveis de ambiente (`DISCORD_BOT_TOKEN`, `FIREBASE_SERVICE_ACCOUNT`, etc.)
- [ ] Expor endpoint webhook e configurar o `BOT_DEPLOY_WEBHOOK_SECRET`

---

## Docs Relacionados

- [DEPLOYMENT.md](./DEPLOYMENT.md) — Ambientes, branches e workflows
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Infraestrutura geral
