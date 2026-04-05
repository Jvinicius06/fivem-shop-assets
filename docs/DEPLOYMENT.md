# Deployment & CI/CD

> Configuracao de ambientes, deploy e monitoramento.

---

## Sumario

- [Ambientes](#ambientes)
- [Firebase Setup](#firebase-setup)
- [Secrets e Variaveis](#secrets-e-variaveis)
- [CI/CD (GitHub Actions)](#cicd-github-actions)
- [Deploy Manual](#deploy-manual)
- [Discord Bot Deploy](#discord-bot-deploy)
- [Monitoramento](#monitoramento)
- [Backup](#backup)

---

## Ambientes

| Ambiente | Firebase Project | Branch | URL |
|----------|-----------------|--------|-----|
| **Staging** | `loja-fivem-staging` | `develop` | staging.lojafivem.com |
| **Production** | `loja-fivem-prod` | `main` | lojafivem.com |

### .firebaserc

```json
{
  "projects": {
    "staging": "loja-fivem-staging",
    "production": "loja-fivem-prod"
  }
}
```

---

## Firebase Setup

### Servicos a Ativar

- [x] Cloud Firestore (Native mode)
- [x] Firebase Authentication
- [x] Firebase Storage
- [x] Cloud Functions (v2, 2nd gen)
- [x] Firebase Hosting
- [x] Firebase App Check (opcional, futuro)

### Plano: Blaze (Pay-as-you-go)

Obrigatorio para Cloud Functions. Ver [BUSINESS_PLAN.md](./BUSINESS_PLAN.md) para estimativa de custos.

### Regiao

```
Primaria: southamerica-east1 (Sao Paulo)
```

Todas as Cloud Functions, Firestore e Storage devem estar nesta regiao.

### firebase.json

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": {
    "rules": "storage.rules"
  },
  "hosting": {
    "public": "packages/web/dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      { "source": "**", "destination": "/index.html" }
    ]
  },
  "functions": [
    {
      "source": "packages/functions",
      "codebase": "default",
      "runtime": "nodejs22",
      "region": "southamerica-east1"
    }
  ]
}
```

---

## Secrets e Variaveis

### Firebase Secrets (via `firebase functions:secrets:set`)

| Secret | Descricao |
|--------|-----------|
| `STRIPE_SECRET_KEY` | Chave secreta do Stripe |
| `STRIPE_WEBHOOK_SECRET` | Secret para verificar webhooks Stripe |
| `MERCADOPAGO_ACCESS_TOKEN` | Token de acesso MercadoPago |
| `MERCADOPAGO_WEBHOOK_SECRET` | Secret para webhooks MercadoPago |
| `DISCORD_CLIENT_ID` | OAuth2 client ID |
| `DISCORD_CLIENT_SECRET` | OAuth2 client secret |
| `DISCORD_BOT_TOKEN` | Token do bot Discord |
| `GITHUB_APP_ID` | ID da GitHub App |
| `GITHUB_PRIVATE_KEY` | Private key da GitHub App (PEM) |
| `GITHUB_INSTALLATION_ID` | Installation ID na org |
| `LICENSE_HMAC_SECRET` | Secret para hash de license keys |
| `TEBEX_PUBLIC_TOKEN` | Token publico da Tebex Headless API |
| `TEBEX_PRIVATE_KEY` | Chave privada da Tebex Headless API |
| `TEBEX_WEBHOOK_SECRET` | Secret para verificar webhooks Tebex |

### Environment Config (via `defineString()`)

| Variavel | Descricao |
|----------|-----------|
| `DISCORD_GUILD_ID` | ID do servidor Discord |
| `DISCORD_CUSTOMER_ROLE_ID` | ID da role @Customer |
| `GITHUB_ORG` | Nome da org GitHub |
| `APP_URL` | URL base da aplicacao |

### Setup Inicial

```bash
# Definir secrets (producao)
firebase use production
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
firebase functions:secrets:set DISCORD_CLIENT_SECRET
firebase functions:secrets:set DISCORD_BOT_TOKEN
firebase functions:secrets:set LICENSE_HMAC_SECRET
firebase functions:secrets:set TEBEX_PUBLIC_TOKEN
firebase functions:secrets:set TEBEX_PRIVATE_KEY
firebase functions:secrets:set TEBEX_WEBHOOK_SECRET
# ... repetir para cada secret

# Definir secrets (staging)
firebase use staging
# ... mesmos comandos com valores de teste
```

---

## CI/CD (GitHub Actions)

### Workflow: Deploy Functions + Web

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, develop]

env:
  FIREBASE_PROJECT_STAGING: loja-fivem-staging
  FIREBASE_PROJECT_PROD: loja-fivem-prod

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run lint --workspaces
      - run: npm run typecheck --workspaces
      - run: npm run test --workspaces

  deploy:
    needs: lint-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run build --workspaces

      - name: Set Firebase project
        run: |
          if [ "${{ github.ref }}" == "refs/heads/main" ]; then
            echo "FIREBASE_PROJECT=${{ env.FIREBASE_PROJECT_PROD }}" >> $GITHUB_ENV
          else
            echo "FIREBASE_PROJECT=${{ env.FIREBASE_PROJECT_STAGING }}" >> $GITHUB_ENV
          fi

      - name: Deploy Hosting (SPA)
        run: npx firebase-tools deploy --only hosting --project ${{ env.FIREBASE_PROJECT }}
        env:
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}

      - name: Deploy Functions
        run: npx firebase-tools deploy --only functions --project ${{ env.FIREBASE_PROJECT }}
        env:
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}

      - name: Deploy Firestore Rules + Indexes
        run: npx firebase-tools deploy --only firestore --project ${{ env.FIREBASE_PROJECT }}
        env:
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}
```

### Workflow: Deploy Discord Bot

```yaml
# .github/workflows/deploy-bot.yml
name: Deploy Discord Bot

on:
  push:
    tags: ['bot-v*']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build and push to Cloud Run
        uses: google-github-actions/deploy-cloudrun@v2
        with:
          service: discord-bot
          region: southamerica-east1
          source: packages/discord-bot
          env_vars: |
            NODE_ENV=production
          secrets: |
            DISCORD_BOT_TOKEN=DISCORD_BOT_TOKEN:latest
            FIREBASE_SERVICE_ACCOUNT=FIREBASE_SA_KEY:latest
```

---

## Deploy Manual

### Pre-requisitos

```bash
npm install -g firebase-tools
firebase login
```

### Comandos

```bash
# Build
npm run build --workspaces

# Deploy tudo (staging)
firebase use staging
firebase deploy

# Deploy apenas functions
firebase deploy --only functions

# Deploy apenas hosting
firebase deploy --only hosting

# Deploy apenas regras Firestore
firebase deploy --only firestore:rules

# Deploy apenas indexes
firebase deploy --only firestore:indexes

# Deploy para producao
firebase use production
firebase deploy
```

---

## Discord Bot Deploy

### Cloud Run

```bash
# Build da imagem
cd packages/discord-bot
docker build -t gcr.io/loja-fivem-prod/discord-bot:latest .
docker push gcr.io/loja-fivem-prod/discord-bot:latest

# Deploy
gcloud run deploy discord-bot \
  --image gcr.io/loja-fivem-prod/discord-bot:latest \
  --region southamerica-east1 \
  --min-instances 1 \
  --max-instances 1 \
  --memory 256Mi \
  --cpu 0.5 \
  --set-secrets DISCORD_BOT_TOKEN=DISCORD_BOT_TOKEN:latest
```

---

## Monitoramento

### Cloud Logging

Todos os logs das Cloud Functions e Cloud Run vao automaticamente para Cloud Logging.

### Alertas Obrigatorios

| Alerta | Condicao | Acao |
|--------|----------|------|
| Function error rate | > 1% em 5 min | Notificar no Discord #admin-logs |
| Validation latency | p95 > 500ms | Investigar cold starts |
| Firestore reads | > 80% da cota diaria | Otimizar queries |
| Cloud Run restart | Bot reiniciou | Verificar crash logs |

### Uptime Monitoring

- **UptimeRobot** (free) ou **Cloud Monitoring** uptime check
- Endpoint monitorado: `GET /api/v1/scripts` (health check)
- Endpoint critico: `POST /validate` (synthetic monitor)
- Frequencia: a cada 5 minutos
- Alerta: email + Discord webhook

### Metricas Custom

```typescript
// Cloud Functions logger para metricas
import { logger } from 'firebase-functions/v2';

logger.info('license_validation', {
  licenseId: 'xxx',
  scriptId: 'advanced-garage',
  latencyMs: 45,
  result: 'valid',
  cacheHit: false,
});
```

---

## Backup

### Firestore Scheduled Export

```bash
# Configurar export diario para Cloud Storage
gcloud firestore export gs://loja-fivem-prod-backups/$(date +%Y-%m-%d) \
  --project loja-fivem-prod
```

**Automacao via Cloud Scheduler:**

```typescript
// Scheduled function: every 24 hours at 03:00 BRT
export const dailyBackup = onSchedule(
  { schedule: 'every day 06:00', timeZone: 'America/Sao_Paulo' },
  async () => {
    const client = new FirestoreAdminClient();
    await client.exportDocuments({
      name: `projects/loja-fivem-prod/databases/(default)`,
      outputUriPrefix: `gs://loja-fivem-prod-backups/${new Date().toISOString().split('T')[0]}`,
    });
    logger.info('Daily backup completed');
  },
);
```

### Retencao

- Manter backups dos ultimos 30 dias
- Lifecycle rule no Cloud Storage para auto-delete apos 30 dias

### GitHub Repos

Repos de scripts sao versionados no Git -- backup inerente. GitHub tem uptime 99.9%.

---

## Checklist de Primeiro Deploy

### Staging

- [ ] Criar projeto Firebase `loja-fivem-staging`
- [ ] Ativar servicos (Firestore, Auth, Storage, Functions, Hosting)
- [ ] Configurar regiao `southamerica-east1`
- [ ] Definir todos os secrets (com valores de teste)
- [ ] Deploy Firestore rules + indexes
- [ ] Deploy Cloud Functions
- [ ] Build frontend (`npm run build --workspace=packages/web`) e deploy Hosting
- [ ] Testar fluxo de compra com Stripe test mode
- [ ] Testar Discord OAuth
- [ ] Testar validacao de licenca

### Producao

- [ ] Criar projeto Firebase `loja-fivem-prod`
- [ ] Repetir setup do staging com valores de producao
- [ ] Configurar dominio customizado no Firebase Hosting
- [ ] Configurar SSL (automatico pelo Firebase)
- [ ] validateLicense com `minInstances: 1`
- [ ] Configurar Cloud Scheduler para backup diario
- [ ] Configurar alertas de monitoramento
- [ ] Configurar UptimeRobot
- [ ] Smoke test de todos os fluxos

---

## Docs Relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Infraestrutura geral
- [CODESTYLE.md](./CODESTYLE.md) -- CI lint/test configs
- [BUSINESS_PLAN.md](./BUSINESS_PLAN.md) -- Estimativa de custos
