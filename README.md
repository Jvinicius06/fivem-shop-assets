# Loja FiveM

Plataforma de venda de scripts para servidores FiveM com sistema de licenciamento, atualizacoes via Git e integracao Discord.

## Stack

- **Frontend:** React 19, Vite 6, React Router 7, TypeScript, Tailwind CSS, shadcn/ui, react-i18next
- **Backend:** Firebase Cloud Functions v2, Express, Zod
- **Database:** Cloud Firestore
- **Auth:** Discord OAuth2 + Firebase Custom Tokens
- **Pagamentos:** Stripe + MercadoPago (PIX) + Tebex (PayPal, crypto)
- **Bot:** Discord.js v14 (Cloud Run)
- **Updates:** Git sync via GitHub Organization
- **Licenciamento:** HMAC-hashed keys, validacao server-side, cache local

## Estrutura

```
loja-fivem/
├── docs/                  # Documentacao de arquitetura (12 docs)
├── packages/
│   ├── web/               # React SPA + Vite (loja + dashboard + admin)
│   ├── functions/         # Firebase Cloud Functions
│   ├── discord-bot/       # Discord.js bot
│   ├── fivem-loader/      # SDK Lua para validacao de licenca
│   └── shared/            # Tipos e schemas compartilhados
├── scripts/               # Scripts utilitarios
├── firebase.json
├── firestore.rules
└── firestore.indexes.json
```

## Documentacao

| Documento | Descricao |
|-----------|-----------|
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Arquitetura do sistema e tech stack |
| [FEATURES](docs/FEATURES.md) | Lista completa de funcionalidades |
| [DATABASE](docs/DATABASE.md) | Schema Firestore completo |
| [API](docs/API.md) | Endpoints da API REST |
| [AUTHENTICATION](docs/AUTHENTICATION.md) | Fluxos de autenticacao |
| [LICENSING](docs/LICENSING.md) | Sistema de licenciamento |
| [GIT_SYNC](docs/GIT_SYNC.md) | Sistema de atualizacao via Git |
| [DISCORD](docs/DISCORD.md) | Bot Discord e integracao |
| [CODESTYLE](docs/CODESTYLE.md) | Convencoes de codigo |
| [DEPLOYMENT](docs/DEPLOYMENT.md) | Deploy e CI/CD |
| [TEBEX](docs/TEBEX.md) | Integracao Tebex (Headless API, webhooks) |
| [BUSINESS_PLAN](docs/BUSINESS_PLAN.md) | Plano de negocio |
| [ROADMAP](docs/ROADMAP.md) | Fases de desenvolvimento |

## Setup Rapido

```bash
# Instalar dependencias
npm install

# Iniciar Firebase emulators
firebase emulators:start

# Iniciar frontend (dev) -- Vite dev server
npm run dev --workspace=packages/web

# Deploy para staging
firebase use staging
firebase deploy
```

## Licenca

Proprietario. Todos os direitos reservados.
