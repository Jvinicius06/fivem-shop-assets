# Roadmap

> Fases de desenvolvimento e milestones do projeto.

---

## Visao Geral

```
Fase 1        Fase 2         Fase 3         Fase 4         Fase 5         Fase 6
Foundation    Store Core     Licensing      Git Sync       Discord Bot    Polish
Sem 1-3       Sem 4-6        Sem 7-8        Sem 9-10       Sem 11-12      Sem 13-14
   |             |              |              |              |              |
   v             v              v              v              v              v
[Setup]     [Catalogo]     [Validate]     [GitHub]       [Bot]          [Launch]
[Auth]      [Checkout]     [FiveM SDK]    [Updates]      [Commands]     [Analytics]
[Schema]    [Dashboard]    [Admin lic]    [Revogacao]    [Tickets]      [MercadoPago]
                                                                        [Beta]
```

---

## Fase 1: Foundation (Semanas 1-3)

**Objetivo:** Scaffolding do projeto, Firebase configurado, autenticacao funcionando.

### Semana 1: Project Setup

- [ ] Inicializar monorepo com npm workspaces
- [ ] Configurar TypeScript (tsconfig.base.json + por package)
- [ ] Configurar ESLint + Prettier + Husky + lint-staged
- [ ] Criar projeto Firebase (staging)
- [ ] Configurar Firestore rules + indexes iniciais
- [ ] Configurar Firebase Hosting
- [ ] Setup React 19 + Vite 6 + React Router v7
- [ ] Instalar e configurar Tailwind CSS + shadcn/ui
- [ ] Setup react-i18next (i18n com /:locale routing)
- [ ] Criar layout base (header, footer, navigation)

### Semana 2: Autenticacao

- [ ] Implementar Discord OAuth2 flow (Cloud Function)
- [ ] Implementar Firebase Custom Token generation
- [ ] Frontend: pagina de login, callback handler
- [ ] Frontend: signInWithCustomToken integration
- [ ] Implementar email/password como fallback
- [ ] Protecao de rotas autenticadas (route guards React Router)
- [ ] RBAC: custom claims (customer, admin, superadmin)
- [ ] Trigger: onUserCreate -> criar doc em users/
- [ ] Testar com Firebase Emulator Suite

### Semana 3: Estrutura Base

- [ ] Configurar Cloud Functions v2 com Express router
- [ ] Middleware: auth verification, admin check, rate limiting
- [ ] Implementar AppError class e error handling global
- [ ] Criar package shared (types, constants, Zod schemas)
- [ ] Deploy de staging funcional
- [ ] CI/CD basico (GitHub Actions: lint + test + deploy staging)

**Milestone:** Usuario consegue logar via Discord e ver dashboard vazio.

---

## Fase 2: Store Core (Semanas 4-6)

**Objetivo:** Catalogo de scripts, checkout e dashboard do cliente funcionais.

### Semana 4: Catalogo

- [ ] CRUD de scripts no admin (criar, editar, arquivar)
- [ ] Upload de media para Firebase Storage (thumbnail, screenshots)
- [ ] Listagem publica de scripts com filtros e busca
- [ ] Pagina de detalhe do script (descricao, media, preco, changelog)
- [ ] i18n: traducoes para paginas da loja

### Semana 5: Checkout e Pagamentos

- [ ] Integracao Stripe Checkout (pagamento unico)
- [ ] Webhook handler: checkout.session.completed
- [ ] Criar order no Firestore on payment
- [ ] Gerar license key automaticamente
- [ ] Pagina de confirmacao pos-compra
- [ ] Carrinho (localStorage + UI)
- [ ] Campo de cupom de desconto
- [ ] CRUD de cupons no admin

### Semana 6: Dashboard do Cliente

- [ ] Pagina "Minhas Licencas" -- lista com status
- [ ] Pagina "Meus Pedidos" -- historico
- [ ] Pagina "Downloads" -- lista de scripts comprados
- [ ] Pagina "Configuracoes" -- editar perfil, GitHub username, idioma
- [ ] Exibir license key (com copy button)
- [ ] i18n: traducoes para dashboard

**Milestone:** Fluxo completo de compra funcionando (browse -> pay -> license).

---

## Fase 3: Licensing (Semanas 7-8)

**Objetivo:** Sistema de licenciamento robusto com validacao real-time.

### Semana 7: Validacao

- [ ] Cloud Function separada: validateLicense
- [ ] Hash HMAC-SHA256 de license keys
- [ ] Fluxo de validacao completo (10 steps)
- [ ] validationCache com TTL (Firestore)
- [ ] Rate limiting por IP e por key
- [ ] Response signing (HMAC)
- [ ] minInstances: 1 para eliminar cold start

### Semana 8: FiveM Loader + Admin

- [ ] FiveM Loader SDK (Lua): HTTP POST + cache local
- [ ] Auto-bind na primeira validacao
- [ ] Grace period handling
- [ ] StopResource() em licenca invalida
- [ ] Admin: pagina de gerenciamento de licencas
- [ ] Admin: revogar / suspender / reativar licenca
- [ ] Admin: gerar licenca manualmente
- [ ] Audit log (licenseEvents)
- [ ] Testar com servidor FiveM real

**Milestone:** Script FiveM validando licenca contra a API.

---

## Fase 4: Git Sync (Semanas 9-10)

**Objetivo:** Clientes recebem updates via git pull.

### Semana 9: Setup GitHub

- [ ] Criar GitHub Organization
- [ ] Criar GitHub App com permissoes necessarias
- [ ] Implementar gitService (grant/revoke collaborator)
- [ ] Trigger: on purchase -> grant git read access
- [ ] Pagina "Git Access" no dashboard (instrucoes de clone)
- [ ] Config preservation: .gitignore pattern para config.lua
- [ ] README template para cada repo de script

### Semana 10: Updates e Revogacao

- [ ] Admin: "Publicar nova versao" (tag git + update Firestore)
- [ ] Download proxy com watermark injection
- [ ] URL assinada para download (5min TTL)
- [ ] Scheduled function: reconciliacao de acesso git
- [ ] Revogacao de acesso on license expire/revoke
- [ ] Endpoint GET /me/downloads/:scriptId

**Milestone:** Cliente faz git pull e recebe update de script.

---

## Fase 5: Discord Bot (Semanas 11-12)

**Objetivo:** Bot funcional com commands de licenca, notificacoes e tickets.

### Semana 11: Bot Core

- [ ] Setup Discord.js v14 com slash commands
- [ ] Deploy no Cloud Run (min-instances: 1)
- [ ] `/license check` -- status da licenca
- [ ] `/license list` -- listar licencas do usuario
- [ ] `/license activate` -- ativar em servidor
- [ ] `/license deactivate` -- desativar servidor
- [ ] `/link-account` -- vincular conta Discord a loja
- [ ] Auto-role on purchase (@Customer + @Script)

### Semana 12: Notificacoes e Tickets

- [ ] Notificacao de compra (#purchase-log + DM)
- [ ] Notificacao de update (#updates + DM holders)
- [ ] Warning de expiracao (DM 7d, 3d, 1d antes)
- [ ] `/ticket create` + `/ticket close`
- [ ] Canal privado por ticket
- [ ] `/admin license revoke`
- [ ] `/admin license generate`
- [ ] `/admin customer info`

**Milestone:** Gerenciamento completo de licencas via Discord.

---

## Fase 6: Polish & Launch (Semanas 13-14)

**Objetivo:** Qualidade, seguranca, e lancamento beta.

### Semana 13: Complementos

- [ ] Integracao MercadoPago (PIX, cartao BR)
- [ ] Integracao Tebex Headless API (checkout, webhooks)
- [ ] Mapeamento de pacotes Tebex (tebexMappings)
- [ ] Webhook handler Tebex (payment + recurring)
- [ ] Admin: dashboard de analytics (receita, pedidos, usuarios)
- [ ] Agregacao diaria de metricas (scheduled function)
- [ ] Sistema de reviews (1-5 estrelas + comentario)
- [ ] Email de confirmacao de compra (Firebase Extensions ou SendGrid)
- [ ] SEO: sitemap, meta tags, hreflang
- [ ] Performance: Lighthouse audit, otimizar images

### Semana 14: Seguranca e Launch

- [ ] Security audit: Firestore rules, CORS, rate limits
- [ ] Testar todos os fluxos end-to-end
- [ ] Obfuscacao do FiveM Loader (build pipeline)
- [ ] Configurar monitoramento (alertas, uptime check)
- [ ] Configurar backup diario do Firestore
- [ ] Criar projeto Firebase de producao
- [ ] Deploy em producao com dominio customizado
- [ ] Lancar para beta com clientes selecionados
- [ ] Coletar feedback e iterar

**Milestone:** Loja em producao com primeiros clientes reais.

---

## Fase 7: Pos-Lancamento (Ongoing)

Priorizacao baseada em feedback dos clientes.

### Prioridade Alta

- [ ] Stripe Billing para subscriptions (monthly/yearly)
- [ ] Subscription all-access (planos Basic/Pro/Team)
- [ ] Transferencia de licenca via bot e dashboard
- [ ] Pagina publica de status (statuspage)

### Prioridade Media

- [ ] CFX Asset Escrow integration (protecao maxima)
- [ ] Canary token extraction tool (leak detection)
- [ ] Programa de afiliados / indicacao
- [ ] Blog com tutoriais FiveM (SEO)
- [ ] Novos idiomas (ES, FR)
- [ ] Mobile-responsive refinements

### Prioridade Baixa

- [ ] Gitea self-hosted (se GitHub limitar)
- [ ] Marketplace para devs terceiros
- [ ] API publica para integracao externa
- [ ] App mobile (React Native)
- [ ] Sistema de pontos / fidelidade

---

## Dependencias Criticas

```
Firebase Setup ──> Auth ──> Cloud Functions ──> Tudo mais
                                    |
                         ┌──────────┼──────────┐
                         v          v          v
                    Stripe     Validate    GitHub
                   Checkout    License     Access
                         |          |          |
                         v          v          v
                     Orders   FiveM SDK   Git Sync
                         |
                         v
                    Discord Bot
                    (roles, DMs)
```

---

## Docs Relacionados

- [FEATURES.md](./FEATURES.md) -- Todas as features detalhadas
- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Como tudo se conecta
- [BUSINESS_PLAN.md](./BUSINESS_PLAN.md) -- KPIs e targets
- [TEBEX.md](./TEBEX.md) -- Integracao Tebex
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- Checklist de deploy
