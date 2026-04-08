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
| `GCP_SA_KEY` | `deploy-bot.yml` | Sim (para o bot) | JSON completo de uma Service Account GCP com role `Cloud Run Admin` e `Service Account User`. |

### Como gerar o FIREBASE_TOKEN

```bash
firebase login:ci
```

Copie o token exibido no terminal e salve como secret `FIREBASE_TOKEN`.

### Como gerar o GCP_SA_KEY

1. Acesse [IAM & Admin > Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts) no projeto `loja-fivem-prod`
2. Crie uma Service Account (ex.: `github-actions-bot`)
3. Atribua as roles:
   - `Cloud Run Admin`
   - `Service Account User`
   - `Storage Admin` (necessario para Cloud Build fazer upload da imagem)
4. Gere uma chave JSON: **Keys > Add Key > Create new key > JSON**
5. Salve o conteudo do arquivo `.json` como secret `GCP_SA_KEY`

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

## Secrets no Cloud Run (Discord Bot)

O bot no Cloud Run acessa os seguintes secrets diretamente pelo GCP Secret Manager do projeto `loja-fivem-prod`. Eles devem ser criados la:

| Secret no GCP | Descricao |
|---------------|-----------|
| `DISCORD_BOT_TOKEN` | Token do bot Discord (mesmo valor do Firebase secret) |
| `FIREBASE_SA_KEY` | JSON key de uma Service Account com permissao de leitura/escrita no Firestore |

Para criar no GCP:

```bash
# Criar secret
echo -n "valor-do-secret" | gcloud secrets create DISCORD_BOT_TOKEN \
  --data-file=- \
  --project=loja-fivem-prod

# Atualizar versao de um secret existente
echo -n "novo-valor" | gcloud secrets versions add DISCORD_BOT_TOKEN \
  --data-file=- \
  --project=loja-fivem-prod
```

---

## Checklist de Configuracao

### GitHub (Settings > Secrets and variables > Actions)

- [ ] `FIREBASE_TOKEN` — gerado via `firebase login:ci`
- [ ] `GCP_SA_KEY` — JSON da Service Account para Cloud Run (apenas se for usar o bot)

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

### GCP Secret Manager — Production (`loja-fivem-prod`) — Discord Bot

- [ ] `DISCORD_BOT_TOKEN`
- [ ] `FIREBASE_SA_KEY`

---

## Docs Relacionados

- [DEPLOYMENT.md](./DEPLOYMENT.md) — Ambientes, branches e workflows
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Infraestrutura geral
