# Features

> Lista completa de funcionalidades organizadas por modulo.

---

## Sumario

- [Store Frontend](#store-frontend)
- [Dashboard do Cliente](#dashboard-do-cliente)
- [Painel Admin](#painel-admin)
- [Licenciamento](#licenciamento)
- [Git Sync](#git-sync)
- [Discord Bot](#discord-bot)
- [FiveM Loader](#fivem-loader)
- [Pagamentos](#pagamentos)
- [i18n](#i18n)
- [Analytics](#analytics)

---

## Store Frontend

### Catalogo

- [ ] Listagem de scripts com grid/cards responsivo
- [ ] Filtros por categoria (vehicles, jobs, ui, admin, economy, misc)
- [ ] Filtros por framework (ESX, QBCore, QBox, Standalone)
- [ ] Tags livres para busca
- [ ] Ordenacao: mais recentes, preco, avaliacao, downloads
- [ ] Busca por texto (nome, descricao)
- [ ] Paginacao cursor-based (infinite scroll ou paginas)

### Pagina do Script

- [ ] Nome, descricao completa (Markdown renderizado)
- [ ] Screenshots com galeria/lightbox
- [ ] Video embed (YouTube)
- [ ] Preco com seletor de moeda (BRL/USD)
- [ ] Badges de framework (ESX, QBCore, etc)
- [ ] Changelog das ultimas versoes
- [ ] Lista de dependencias
- [ ] Reviews e avaliacao media (1-5 estrelas)
- [ ] Botao "Adicionar ao Carrinho"
- [ ] Botao "Trial Gratuito" (quando disponivel)
- [ ] Scripts relacionados

### Carrinho e Checkout

- [ ] Carrinho persistido em localStorage
- [ ] Adicionar/remover itens
- [ ] Campo de cupom de desconto
- [ ] Selecao de tipo de licenca (per_server, per_account, etc)
- [ ] Selecao de gateway (Stripe ou MercadoPago)
- [ ] Redirect para checkout do gateway
- [ ] Pagina de confirmacao pos-compra

### Autenticacao

- [ ] Login com Discord (primario)
- [ ] Login com email/password (fallback)
- [ ] Pagina de registro
- [ ] Recuperacao de senha (email)
- [ ] Protecao de rotas autenticadas

---

## Dashboard do Cliente

### Visao Geral

- [ ] Resumo: total gasto, licencas ativas, scripts comprados
- [ ] Ultimas atividades

### Minhas Licencas

- [ ] Lista de todas as licencas com status (active, expired, etc)
- [ ] Detalhes de cada licenca: chave (parcial), script, tipo, ativacoes
- [ ] Ativar licenca em servidor (input CFX + IP)
- [ ] Desativar servidor
- [ ] Ver historico de validacoes
- [ ] Solicitar transferencia

### Meus Downloads

- [ ] Lista de scripts comprados
- [ ] Botao de download (ZIP watermarked)
- [ ] Selecao de versao para download
- [ ] Instrucoes de git clone
- [ ] Badge "Update disponivel" quando versao nova

### Meus Pedidos

- [ ] Historico de pedidos com status
- [ ] Detalhes do pedido (itens, valores, gateway)
- [ ] Nota fiscal / recibo

### Configuracoes

- [ ] Editar nome de exibicao
- [ ] Vincular/desvincular GitHub username
- [ ] Vincular/desvincular Discord (se logou por email)
- [ ] Preferencia de idioma (pt-BR / en)
- [ ] Preferencia de moeda

---

## Painel Admin

### Dashboard

- [ ] Metricas do dia: receita, pedidos, novos usuarios
- [ ] Grafico de receita (7d, 30d, 90d)
- [ ] Top scripts por venda
- [ ] Licencas ativas vs expiradas (gauge)
- [ ] Ultimas compras (feed)

### Gerenciar Scripts

- [ ] CRUD completo (criar, editar, arquivar)
- [ ] Upload de media (thumbnail, screenshots)
- [ ] Configurar preco, tipo de licenca, max servers
- [ ] Configurar trial (duracao, ativado/desativado)
- [ ] Publicar nova versao (changelog, tag git)
- [ ] Vincular repo GitHub
- [ ] Vincular role Discord

### Gerenciar Clientes

- [ ] Lista de clientes com busca
- [ ] Detalhe: perfil, compras, licencas, atividade
- [ ] Banir/desbanir cliente
- [ ] Alterar role (customer -> admin)
- [ ] Gerar licenca manualmente para cliente

### Gerenciar Licencas

- [ ] Lista de todas as licencas com filtros
- [ ] Detalhe: dono, script, ativacoes, historico de validacoes
- [ ] Suspender / reativar licenca
- [ ] Revogar licenca (permanente)
- [ ] Ver audit log (licenseEvents)

### Gerenciar Pedidos

- [ ] Lista de pedidos com filtros (status, data, gateway)
- [ ] Detalhe do pedido
- [ ] Estornar pedido (trigger revogacao de licenca)

### Cupons

- [ ] Criar cupom (%, fixo, validade, limite de usos)
- [ ] Lista de cupons ativos
- [ ] Editar / desativar cupom
- [ ] Estatisticas de uso por cupom

### Configuracoes

- [ ] Configurar gateways de pagamento (keys Stripe/MercadoPago)
- [ ] Configurar Discord webhook URLs
- [ ] Configurar GitHub Organization
- [ ] Customizar branding (logo, cores, nome da loja)

---

## Licenciamento

- [ ] Geracao automatica de license key na compra
- [ ] Hash HMAC-SHA256 da chave (nunca plaintext no DB)
- [ ] Tipos: per_server, per_account, subscription, lifetime, trial
- [ ] State machine: active -> expired / suspended / revoked
- [ ] Binding: CFX license + server IP
- [ ] Auto-bind no primeiro validate (slots disponiveis)
- [ ] Max activations configuravel por produto
- [ ] Grace period configuravel (subscription)
- [ ] Transferencia de licenca (max N transfers)
- [ ] Endpoint de validacao (sub-100ms target)
- [ ] Cache de validacao (Firestore TTL 6h)
- [ ] Rate limiting por IP e por key
- [ ] Audit log completo (licenseEvents)
- [ ] Watermark/canary token por licenca
- [ ] Obfuscacao do loader Lua

---

## Git Sync

- [ ] GitHub Organization com repo privado por script
- [ ] Grant de acesso (read collaborator) on purchase
- [ ] Revogacao de acesso on expire/revoke
- [ ] Reconciliacao diaria (scheduled function)
- [ ] Publicacao de versao: tag git + notificacao
- [ ] Download proxy com watermark (ZIP)
- [ ] URL de download assinada (5min TTL)
- [ ] Preservacao de config (.gitignore pattern)
- [ ] GitHub App para tokens auto-rotativos

---

## Discord Bot

### Commands

- [ ] `/license check` -- status da licenca
- [ ] `/license list` -- listar licencas
- [ ] `/license activate` -- ativar em servidor
- [ ] `/license deactivate` -- desativar servidor
- [ ] `/license transfer` -- transferir licenca
- [ ] `/purchase` -- info do script + link
- [ ] `/ticket create` -- abrir ticket
- [ ] `/ticket close` -- fechar ticket
- [ ] `/link-account` -- vincular conta
- [ ] `/redeem` -- resgatar codigo
- [ ] `/admin license revoke` -- revogar (admin)
- [ ] `/admin license generate` -- gerar manual (admin)
- [ ] `/admin customer info` -- ver cliente (admin)
- [ ] `/admin announce` -- anuncio (admin)

### Automacoes

- [ ] Notificacao de compra (#purchase-log + DM)
- [ ] Notificacao de ativacao (#license-log)
- [ ] Notificacao de update (#updates + DM holders)
- [ ] Warning de expiracao (7d, 3d, 1d antes)
- [ ] Alerta de atividade suspeita (DM)
- [ ] Auto-role on purchase (@Customer + @Script)
- [ ] Role removal on expire/revoke
- [ ] Welcome message para novos membros

### Tickets

- [ ] Criacao de canal privado
- [ ] Sync bidirecional Discord <-> Firestore
- [ ] Fechamento com transcript salvo
- [ ] Cleanup de canal apos 24h do fechamento

---

## FiveM Loader

- [ ] fxmanifest.lua configurado
- [ ] Validacao HTTP POST on resource start
- [ ] Cache local encriptado (AES-256)
- [ ] Grace period quando API inacessivel (72h max)
- [ ] Remote config na response (valores criticos do server)
- [ ] Heartbeat periodico (opcional)
- [ ] Aviso de update disponivel no console
- [ ] StopResource() em caso de licenca invalida
- [ ] Verificacoes distribuidas (anti-bypass)
- [ ] Integrity self-check (SHA-256)

---

## Pagamentos

### Stripe

- [ ] Checkout Session para pagamentos unicos
- [ ] Stripe Billing para subscriptions
- [ ] Webhook handler: payment completed, refund, dispute
- [ ] Suporte a cartao de credito/debito
- [ ] Moeda: USD e BRL

### MercadoPago

- [ ] Checkout Pro para pagamentos
- [ ] PIX (pagamento instantaneo)
- [ ] Boleto bancario
- [ ] Webhook handler: payment approved, refunded
- [ ] Moeda: BRL

### Tebex

- [ ] Integracao Tebex Headless API (checkout com nosso frontend)
- [ ] Criar basket + adicionar packages via API
- [ ] Redirect para checkout Tebex
- [ ] Webhook handler: payment.completed, refunded, dispute
- [ ] Webhook handler: recurring-payment started, renewed, ended
- [ ] Verificacao de assinatura (X-Signature, HMAC-SHA256)
- [ ] Mapeamento Tebex package -> nosso script (tebexMappings)
- [ ] Resolucao de usuario por email/username no webhook
- [ ] Suporte a PayPal, PaySafe, crypto via Tebex

---

## i18n

- [ ] react-i18next configurado com React Router `/:locale/...`
- [ ] Locales: `pt-BR` (padrao), `en`
- [ ] Arquivos de traducao JSON por namespace e locale (`public/locales/{locale}/{ns}.json`)
- [ ] Namespacing por feature (store, dashboard, admin, common)
- [ ] Pluralizacao via ICU message format (i18next-icu plugin)
- [ ] Selector de idioma no header
- [ ] Deteccao automatica de idioma do browser (i18next-browser-languagedetector)
- [ ] Lazy loading de namespaces sob demanda (i18next-http-backend)
- [ ] URLs localizadas: `/pt-BR/scripts/...`, `/en/scripts/...` via React Router
- [ ] Fallback para `en` quando chave nao existe
- [ ] Formatos localizados: moeda, data, numeros

---

## Analytics

- [ ] Agregacao diaria de metricas (Cloud Function scheduled)
- [ ] Revenue por periodo
- [ ] Pedidos por periodo
- [ ] Novos usuarios por periodo
- [ ] Top scripts por venda e receita
- [ ] Validacoes de licenca por dia
- [ ] Graficos no admin dashboard (Recharts ou similar)

---

## Docs Relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Como os modulos se conectam
- [DATABASE.md](./DATABASE.md) -- Schema por feature
- [API.md](./API.md) -- Endpoints por feature
- [TEBEX.md](./TEBEX.md) -- Detalhes da integracao Tebex
- [ROADMAP.md](./ROADMAP.md) -- Quando cada feature sera implementada
