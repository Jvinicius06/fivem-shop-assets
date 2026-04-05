# Arquitetura do Sistema

> Visao geral da arquitetura, tech stack e decisoes tecnicas da Loja FiveM.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Diagrama de Arquitetura](#diagrama-de-arquitetura)
- [Tech Stack](#tech-stack)
- [Packages do Monorepo](#packages-do-monorepo)
- [Fluxos de Dados](#fluxos-de-dados)
- [Decisoes Arquiteturais](#decisoes-arquiteturais)
- [Escalabilidade](#escalabilidade)

---

## Visao Geral

A Loja FiveM e uma plataforma de venda de scripts para FiveM composta por 5 modulos principais:

1. **Web App** -- Loja publica + dashboard do cliente + painel admin
2. **Cloud Functions** -- API REST, webhooks de pagamento, triggers de banco
3. **Discord Bot** -- Gerenciamento de licencas, notificacoes, suporte
4. **FiveM Loader** -- SDK Lua embarcado nos scripts vendidos
5. **Git Sync** -- Sistema de atualizacoes via repositorios GitHub privados

---

## Diagrama de Arquitetura

```
                            +--------------------------+
                            |        CLIENTES          |
                            +--------------------------+
                            |                          |
              +-------------+    +----------+    +-----+-------+
              |  Browser    |    |  FiveM   |    |  Discord    |
              | (React SPA) |    |  Server  |    |  Bot (d.js) |
              +------+------+    +----+-----+    +------+------+
                     |                |                  |
                     | HTTPS          | HTTPS            | Firebase
                     |                | (validate)       | Admin SDK
                     v                v                  v
+--------------------------------------------------------------------+
|                 FIREBASE CLOUD FUNCTIONS (v2)                       |
|                                                                    |
|  +--------------------------------------------------------------+  |
|  |  api (Express Router)                  | validateLicense     |  |
|  |  ├── /api/v1/scripts/*     (CRUD)      | (funcao separada)   |  |
|  |  ├── /api/v1/orders/*      (checkout)  | - scaling indep.    |  |
|  |  ├── /api/v1/licenses/*    (manage)    | - minInstances: 1   |  |
|  |  ├── /api/v1/auth/*        (OAuth)     | - sub-100ms target  |  |
|  |  ├── /api/v1/admin/*       (admin)     |                     |  |
|  |  └── /api/v1/webhooks/*    (Stripe/MP) |                     |  |
|  +--------------------------------------------------------------+  |
|                                                                    |
|  +--------------------------------------------------------------+  |
|  |  Firestore Triggers                                          |  |
|  |  ├── onUserCreate    -> welcome, Discord link                |  |
|  |  ├── onOrderPaid     -> gerar licenca, grant git, notify     |  |
|  |  ├── onLicenseChange -> notify Discord, sync roles           |  |
|  |  └── onScriptUpdate  -> notify compradores, push release     |  |
|  +--------------------------------------------------------------+  |
|                                                                    |
+----+----------+-----------+----------+-----------------------------+
     |          |           |          |
     v          v           v          v
+--------+ +--------+ +---------+ +------------------------------+
|Firestore| |Firebase| |Firebase | |     Servicos Externos        |
|   DB    | |  Auth  | | Storage | |                              |
|         | |        | |         | | - Stripe (pagamentos intl)   |
|- users  | |- Email | |- images | | - MercadoPago (PIX, BR)      |
|- products | |- Discord| |- zips | | - Tebex (PayPal, crypto,     |
|- orders | |  OAuth | |         | |   comunidade FiveM)           |
|- licenses|        | |         | | - GitHub API (repos privados) |
|- tickets| |        | |         | | - Discord API (bot, OAuth)   |
|- coupons| |        | |         | | - CFX API (validacao server)  |
+--------+ +--------+ +---------+ +------------------------------+
```

---

## Tech Stack

### Frontend (packages/web)

| Tecnologia | Versao | Finalidade |
|-----------|--------|------------|
| React | 19.x | Biblioteca de UI |
| Vite | 6.x | Build tool e dev server (SPA estatico) |
| React Router | 7.x | Roteamento client-side (SPA) |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Estilizacao utility-first |
| shadcn/ui | latest | Componentes de UI (Radix + Tailwind) |
| Zustand | 5.x | State management (carrinho, auth) |
| react-i18next | latest | Internacionalizacao (i18n) |
| Zod | 3.x | Validacao de formularios (compartilhado com backend) |
| Firebase JS SDK | 11.x | Auth client, Firestore client |

### Backend (packages/functions)

| Tecnologia | Versao | Finalidade |
|-----------|--------|------------|
| Firebase Functions | v2 (2nd gen) | Serverless compute |
| Express | 4.x | Router HTTP dentro da Cloud Function |
| Firebase Admin SDK | 13.x | Acesso privilegiado ao Firestore/Auth |
| Zod | 3.x | Validacao de input em endpoints |
| Stripe SDK | latest | Processamento de pagamentos |
| MercadoPago SDK | latest | Pagamentos BR (PIX, boleto) |
| Tebex Headless API | REST | PayPal, crypto, metodos regionais |
| Octokit | latest | GitHub API (repos, collaborators) |
| Node.js | 22 LTS | Runtime |

### Discord Bot (packages/discord-bot)

| Tecnologia | Versao | Finalidade |
|-----------|--------|------------|
| Discord.js | 14.x | Framework do bot Discord |
| Firebase Admin SDK | 13.x | Acesso direto ao Firestore |
| Node.js | 22 LTS | Runtime |

### FiveM Loader (packages/fivem-loader)

| Tecnologia | Finalidade |
|-----------|------------|
| Lua 5.4 | Linguagem do FiveM server-side |
| PerformHttpRequest | HTTP nativo do FiveM para validacao |

### Infraestrutura

| Servico | Finalidade |
|---------|------------|
| Firebase Hosting | Hospedagem estatica do SPA React (arquivos Vite build) |
| Firestore | Banco de dados NoSQL (Native mode) |
| Firebase Auth | Autenticacao (custom tokens via Discord) |
| Firebase Storage | Armazenamento de media (screenshots, zips) |
| Cloud Run | Hosting do Discord bot (always-on) |
| GitHub Actions | CI/CD (lint, test, deploy) |

---

## Packages do Monorepo

```
loja-fivem/
├── package.json          # Workspaces root
├── packages/
│   ├── web/              # React SPA + Vite (store + dashboard + admin)
│   ├── functions/        # Firebase Cloud Functions
│   ├── discord-bot/      # Discord.js bot
│   ├── fivem-loader/     # Lua license checker
│   └── shared/           # Tipos, constantes, schemas Zod compartilhados
```

### Dependencias entre packages

```
web ──────────> shared
functions ────> shared
discord-bot ──> shared
fivem-loader    (independente, Lua)
```

O package `shared` exporta:
- **Types** -- `License`, `User`, `Order`, `Script`, etc.
- **Constants** -- `LICENSE_STATUS`, `ORDER_STATUS`, error codes
- **Validation schemas** -- Zod schemas usados tanto no frontend (forms) quanto no backend (API input)

---

## Fluxos de Dados

### 1. Fluxo de Compra

```
[Cliente]                [React SPA]            [Cloud Function]         [Stripe]          [Firestore]
    |                        |                       |                     |                   |
    |-- Adiciona ao cart --->|                       |                     |                   |
    |                        |                       |                     |                   |
    |-- Clica "Pagar" ----->|                       |                     |                   |
    |                        |-- POST /checkout ---->|                     |                   |
    |                        |                       |-- Create Session -->|                   |
    |                        |                       |<-- session_url ---- |                   |
    |                        |<-- redirect URL ------|                     |                   |
    |                        |                       |                     |                   |
    |-- Redirect Stripe --->|                       |                     |                   |
    |-- Paga ------------->                          |                     |                   |
    |                                                |                     |                   |
    |                        [Stripe Webhook]        |                     |                   |
    |                        |                       |<-- payment_intent --|                   |
    |                        |                       |                     |                   |
    |                        |                       |-- Create order ---->|                   |
    |                        |                       |-- Create license -->|                   |
    |                        |                       |                     |                   |
    |                        |      [Firestore Trigger: onOrderPaid]       |                   |
    |                        |                       |-- Grant git access (GitHub API)         |
    |                        |                       |-- Discord DM (license key)              |
    |                        |                       |-- Assign Discord roles                  |
    |                        |                       |                     |                   |
    |<---- Email + DM com license key e instrucoes --|                     |                   |
```

### 2. Fluxo de Validacao de Licenca

```
[FiveM Server]                          [validateLicense Function]           [Firestore]
      |                                            |                             |
      |-- Server start / resource start            |                             |
      |                                            |                             |
      |-- POST /api/v1/validate ------------------>|                             |
      |   {licenseKey, cfxLicense, serverIp,       |                             |
      |    resourceName}                           |                             |
      |                                            |-- Rate limit check          |
      |                                            |-- Hash license key          |
      |                                            |-- Query licenses ---------->|
      |                                            |<-- license doc -------------|
      |                                            |                             |
      |                                            |-- Check: status active?     |
      |                                            |-- Check: script match?      |
      |                                            |-- Check: not expired?       |
      |                                            |-- Check: binding match?     |
      |                                            |                             |
      |                                            |-- Update last_seen -------->|
      |                                            |-- Write audit log --------->|
      |                                            |                             |
      |<-- {valid: true, expiresAt, version} ------|                             |
      |                                            |                             |
      |-- Cache result locally (.license_cache)    |                             |
      |-- Resource loads normalmente               |                             |
```

### 3. Fluxo de Atualizacao de Script

```
[Admin]              [Dashboard]        [Cloud Function]        [GitHub]          [Discord Bot]
   |                      |                    |                    |                    |
   |-- Upload v2.1.0 --->|                    |                    |                    |
   |                      |-- POST release -->|                    |                    |
   |                      |                    |-- Push tag ------->|                    |
   |                      |                    |-- Update Firestore |                    |
   |                      |                    |                    |                    |
   |                      |     [Trigger: onScriptUpdate]          |                    |
   |                      |                    |-- List license holders                  |
   |                      |                    |-- Notify via bot --|-----> DM a cada    |
   |                      |                    |                    |       comprador     |
   |                      |                    |-- Post #updates --|-----> Canal Discord |
   |                      |                    |                    |                    |
   |                      |                    |                    |                    |
   [Cliente]              |                    |                    |                    |
   |-- git pull origin main ---------------------------------------->|                 |
   |-- Restart resource   |                    |                    |                    |
```

---

## Decisoes Arquiteturais

### 1. Monorepo com npm Workspaces

**Escolha:** Monorepo com `npm workspaces` (sem Turborepo/Nx inicialmente).

**Motivo:** Permite compartilhar tipos e schemas Zod entre frontend, backend e bot em um unico repositorio. Simplicidade sobre tooling complexo para o tamanho atual do projeto.

**Trade-off:** Se o projeto crescer muito, considerar migrar para Turborepo para caching de builds.

---

### 2. React SPA com Vite (nao Next.js)

**Escolha:** React 19 + Vite 6, SPA puramente estatico.

**Motivo:**
- Dashboard e painel admin sao aplicacoes autenticadas -- nao precisam de SSR/SSG
- Loja publica e SPA com dados carregados via Firestore client SDK -- sem necessidade de server-side rendering
- Vite oferece dev server instantaneo (HMR) e build rapido
- Firebase Hosting serve arquivos estaticos sem custo de Cloud Run
- Menor complexidade operacional (sem server-side, sem Node.js no hosting)
- Deploy e um simples `vite build` + `firebase deploy --only hosting`

**Roteamento:** React Router v7 com rotas `/:locale/store`, `/:locale/dashboard`, `/:locale/admin`.

**SEO:** Para paginas publicas da loja, usar `react-helmet-async` para meta tags dinamicas. Se SEO se tornar critico no futuro, considerar prerendering com `vite-plugin-ssr` ou migrar apenas a loja para um gerador estatico.

---

### 3. Express Dentro de Cloud Function (Backend)

**Escolha:** Uma unica Cloud Function `api` com Express router interno.

**Motivo:** Cada Cloud Function separada tem cold start independente. Com Express, todos os endpoints compartilham uma unica funcao, reduzindo cold starts e simplificando deploy.

**Excecao:** `validateLicense` e uma funcao separada porque:
- E o endpoint mais critico (FiveM servers dependem dele)
- Precisa de scaling independente
- Precisa de `minInstances: 1` para eliminar cold start
- Nao deve carregar imports desnecessarios (Stripe, Discord, etc.)

---

### 4. Firestore (nao Realtime Database)

**Escolha:** Cloud Firestore em Native mode.

**Motivo:**
- Queries mais poderosas (compostas, subcollections)
- Melhor modelo de dados para documentos complexos (licencas, orders)
- TTL policies para limpeza automatica de cache
- Security rules mais expressivas

---

### 5. Discord como Auth Primario

**Escolha:** Discord OAuth2 -> Firebase Custom Token.

**Motivo:** 100% dos clientes FiveM ja tem Discord. Elimina a friccao de criar conta nova. Firebase nao suporta Discord nativamente, entao usamos custom tokens.

**Fallback:** Email/password via Firebase Auth padrao para casos excepcionais.

---

### 6. Discord Bot no Cloud Run (nao Cloud Functions)

**Escolha:** Bot roda em Cloud Run com `min-instances: 1`.

**Motivo:** Discord.js requer WebSocket persistente. Cloud Functions tem timeout de 9 minutos e cold start. Cloud Run permite container always-on com custo previsivel (~$5-10/mes).

**Alternativa:** VPS no Railway/Fly.io se Cloud Run for overkill.

---

### 7. GitHub Organization para Git Sync

**Escolha:** GitHub Organization (free tier) com repos privados.

**Motivo:**
- Repos privados ilimitados no free tier
- Collaborators ilimitados
- API robusta (Octokit) para automacao
- Clientes ja tem conta GitHub (ou criam facilmente)

**Evolucao futura:** Se limites da API do GitHub se tornarem problema (5000 req/hora), migrar para Gitea self-hosted no Cloud Run.

---

### 8. react-i18next para i18n

**Escolha:** `react-i18next` com rota `/:locale/...` via React Router.

**Motivo:**
- Biblioteca i18n mais popular do ecossistema React
- Funciona em SPA puro (sem server-side)
- ICU message format via i18next-icu plugin
- Deteccao automatica de locale via `i18next-browser-languagedetector`
- Namespace por feature (store, dashboard, admin)
- Lazy loading de traducoes por namespace

---

### 9. Regiao southamerica-east1

**Escolha:** Sao Paulo como regiao primaria.

**Motivo:** Mercado principal e Brasil. Minimiza latencia para:
- Servidores FiveM brasileiros (validacao de licenca)
- Clientes acessando a loja
- Pagamentos MercadoPago (PIX)

---

## Escalabilidade

### Limites do Firebase e Mitigacoes

| Recurso | Limite | Mitigacao |
|---------|--------|-----------|
| Firestore writes | 1 write/sec por documento | Distributed counters para campos de alta escrita |
| Firestore reads | 1M/dia (free), pay-as-you-go depois | Cache de validacao (validationCache com TTL) |
| Cloud Functions cold start | ~500ms-2s | `minInstances: 1` no validateLicense |
| Cloud Functions concurrent | 1000 por regiao | Suficiente para o scale previsto |
| GitHub API | 5000 req/hora (authenticated) | Batch operations, cache de tokens |
| Discord API | 50 req/segundo | Fila de notificacoes via Cloud Tasks |

### Estimativa de Custos (Firebase Blaze)

| Escala | Reads/dia | Functions/dia | Custo Mensal Estimado |
|--------|-----------|---------------|----------------------|
| Inicial (100 clientes, 50 servers) | ~10K | ~2K | R$20-50 |
| Moderado (500 clientes, 200 servers) | ~50K | ~10K | R$50-150 |
| Grande (5000 clientes, 2000 servers) | ~500K | ~100K | R$300-600 |

---

## Docs Relacionados

- [DATABASE.md](./DATABASE.md) -- Schema completo do Firestore
- [API.md](./API.md) -- Endpoints da API
- [AUTHENTICATION.md](./AUTHENTICATION.md) -- Fluxos de autenticacao
- [LICENSING.md](./LICENSING.md) -- Sistema de licenciamento
- [GIT_SYNC.md](./GIT_SYNC.md) -- Sistema de atualizacoes via Git
- [DISCORD.md](./DISCORD.md) -- Integracao Discord
- [TEBEX.md](./TEBEX.md) -- Integracao Tebex
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- Deploy e CI/CD
- [CODESTYLE.md](./CODESTYLE.md) -- Convencoes de codigo
