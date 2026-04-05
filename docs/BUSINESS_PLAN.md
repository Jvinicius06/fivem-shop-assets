# Plano de Negocio

> Modelo de negocio, precificacao, analise de mercado e estrategia da Loja FiveM.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Analise de Mercado](#analise-de-mercado)
- [Proposta de Valor](#proposta-de-valor)
- [Modelo de Precificacao](#modelo-de-precificacao)
- [Fontes de Receita](#fontes-de-receita)
- [Estrutura de Custos](#estrutura-de-custos)
- [Gateways de Pagamento](#gateways-de-pagamento)
- [Estrategia de Crescimento](#estrategia-de-crescimento)
- [Metricas Chave](#metricas-chave)

---

## Visao Geral

Plataforma propria de venda de scripts para servidores FiveM (GTA V modificado). A loja oferece scripts de diversas categorias -- veiculos, empregos, UI/HUD, sistemas completos, admin tools -- para os frameworks mais populares (ESX, QBCore, QBox, Standalone).

**Missao:** Oferecer scripts de alta qualidade com a melhor experiencia de compra, atualizacao e suporte do ecossistema FiveM.

---

## Analise de Mercado

### O Ecossistema FiveM

- FiveM: plataforma de multiplayer modificado para GTA V
- Milhares de servidores ativos no Brasil e no mundo
- Cada servidor precisa de dezenas de scripts (recursos)
- Mercado estimado em milhoes de dolares/ano em vendas de scripts

### Relacao com Tebex

Tebex domina o mercado de lojas FiveM (~90% das lojas usam Tebex). Nossa estrategia e **dual**: competir com storefront proprio E integrar como gateway de pagamento.

**Competicao (nosso storefront vs Tebex storefront):**

| Aspecto | Tebex Store | Nossa Loja |
|---------|-------------|------------|
| Revenue share | 5% + taxa do gateway | 0% (Stripe/MP) ou 5% (via Tebex gateway) |
| Customizacao | Templates limitados | Totalmente customizavel |
| Atualizacoes | Re-download manual de ZIP | `git pull` automatico |
| Integracao Discord | Webhooks basicos | Bot nativo com commands |
| Licenciamento | Basico (key + IP) | Avancado (multi-server, grace, transfer) |
| Protecao anti-pirataria | Nenhuma (so entrega o ZIP) | Watermarks + obfuscacao + remote config |
| SEO | Subdominio Tebex | Dominio proprio, SPA React + meta tags |
| i18n | Nao | PT-BR + EN + extensivel |

**Integracao (Tebex como gateway adicional):**

Mesmo sendo concorrente, Tebex e util como gateway porque:
- Clientes FiveM confiam e estao acostumados com o checkout Tebex
- Oferece PayPal, PaySafe e crypto que Stripe/MercadoPago nao cobrem
- Tebex Headless API permite usar nosso frontend com checkout deles
- Compras via Tebex geram licencas automaticamente via webhook

### Pain Points do Mercado

1. **Tebex cobra 5% de receita** -- em cima da taxa do gateway (~3%)
2. **Atualizacoes manuais** -- cliente precisa ir na loja baixar ZIP novamente
3. **Pirataria rampante** -- scripts vazam facilmente (sem watermark, sem protecao)
4. **Suporte fragmentado** -- tickets por email ou Discord sem integracao
5. **Sem protecao de codigo** -- ZIP entregue e facilmente redistribuido

---

## Proposta de Valor

### Para Nos (Vendedores)

1. **Zero revenue share** -- economia de ~5% em cada venda vs Tebex
2. **Controle total** -- dominio proprio, design proprio, regras proprias
3. **Anti-pirataria** -- watermarks, obfuscacao, remote config, canary tokens
4. **Analytics detalhados** -- saber exatamente quem usa, onde usa, quanto usa
5. **Git workflow** -- push uma vez, todos os clientes atualizam

### Para os Clientes

1. **Updates faceis** -- `git pull` em vez de baixar ZIP
2. **Discord nativo** -- gerenciar licencas sem sair do Discord
3. **Multi-server** -- uma licenca, varios servidores
4. **Suporte integrado** -- tickets direto no Discord com contexto da compra
5. **Grace period** -- servidor nao para se a API cair ou se o pagamento atrasar

---

## Modelo de Precificacao

### Scripts Avulsos (Compra Unica)

| Faixa | Preco (BRL) | Preco (USD) | Exemplos |
|-------|------------|------------|----------|
| Simples | R$ 15-30 | $3-6 | HUD simples, emote menu, notify system |
| Medio | R$ 30-80 | $6-16 | Garagem avancada, sistema de emprego, inventario |
| Complexo | R$ 80-200 | $16-40 | MDT policial, sistema de economia, framework HUD |
| Premium | R$ 200-500 | $40-100 | Framework completo, sistema de faccoes |

### Tipos de Licenca por Script

| Tipo | Preco Sugerido | Descricao |
|------|---------------|-----------|
| per_server | Preco base | 1 servidor |
| per_account (3 servers) | Preco base x 1.5 | Ate 3 servidores |
| per_account (5 servers) | Preco base x 2.0 | Ate 5 servidores |
| lifetime | Preco base x 2.5 | Acesso vitalicio + updates |

### Subscription All-Access (Futuro)

| Plano | Preco Mensal | Preco Anual | Inclui |
|-------|-------------|-------------|--------|
| Basic | R$ 49/mes | R$ 399/ano | Acesso a scripts simples + medios |
| Pro | R$ 99/mes | R$ 799/ano | Acesso a todos os scripts |
| Team | R$ 199/mes | R$ 1.599/ano | Pro + 5 servidores + suporte prioritario |

### Trial Gratuito

- Disponivel para scripts selecionados
- Duracao: 3-7 dias (configuravel por script)
- Limitado a 1 servidor
- Sem renovacao (1 trial por cliente por script)
- Objetivo: converter trials em compras

---

## Fontes de Receita

| Fonte | % Estimado | Descricao |
|-------|-----------|-----------|
| Vendas avulsas | 60% | Compra unica de scripts individuais |
| Subscriptions | 25% | Planos mensais/anuais all-access |
| Suporte prioritario | 10% | Suporte premium pago por hora/incidente |
| Scripts custom | 5% | Desenvolvimento sob encomenda (indicacoes) |

---

## Estrutura de Custos

### Custos Fixos Mensais

| Item | Custo Estimado |
|------|---------------|
| Firebase Blaze (pay-as-you-go) | R$ 50-200 |
| Dominio (.com.br ou .com) | R$ 3-10 |
| Cloud Run (Discord bot) | R$ 20-50 |
| GitHub Organization | R$ 0 (free tier) |
| Total fixo mensal | **R$ 70-260** |

### Custos Variaveis (por transacao)

| Gateway | Taxa |
|---------|------|
| Stripe (cartao internacional) | 3.49% + R$ 0.39 |
| Stripe (cartao nacional) | 3.99% + R$ 0.39 |
| MercadoPago (PIX) | 0.99% |
| MercadoPago (cartao) | 4.99% |
| MercadoPago (boleto) | R$ 3.49 por boleto |

### Custo Firebase por Escala

| Escala | Reads/dia | Functions/dia | Custo Firebase/mes |
|--------|-----------|---------------|-------------------|
| Inicial (100 clientes) | ~10K | ~2K | R$ 20-50 |
| Moderado (500 clientes) | ~50K | ~10K | R$ 50-150 |
| Grande (5000 clientes) | ~500K | ~100K | R$ 300-600 |

### Margem Bruta Estimada

Para uma venda de R$ 50 via PIX:
```
Receita:                R$ 50.00
- MercadoPago (0.99%):  R$ 0.50
- Firebase (~0.5%):     R$ 0.25
= Margem bruta:         R$ 49.25 (98.5%)
```

Vs Tebex com mesma venda:
```
Receita:                R$ 50.00
- Tebex (5%):           R$ 2.50
- Gateway (~3%):        R$ 1.50
= Margem bruta:         R$ 46.00 (92%)
```

**Economia: +6.5% de margem por venda.**

---

## Gateways de Pagamento

### Stripe

- **Uso:** Clientes internacionais + cartoes
- **Integracao:** Stripe Checkout (redirect) + Stripe Billing (subscriptions)
- **Moedas:** USD, BRL, EUR
- **Features:** 3D Secure, dispute handling, subscription management

### MercadoPago

- **Uso:** Clientes brasileiros (PIX e dominio)
- **Integracao:** Checkout Pro (redirect)
- **Metodos:** PIX (instantaneo), cartao de credito/debito, boleto
- **Vantagem:** PIX tem taxa muito baixa (0.99%) e confirmacao imediata

### Tebex

- **Uso:** Clientes que confiam no Tebex, PayPal, PaySafe, crypto
- **Integracao:** Tebex Headless API (nosso frontend + checkout Tebex)
- **Metodos:** PayPal, cartao, PaySafe, crypto, metodos regionais
- **Vantagem:** Confianca da comunidade FiveM, metodos alternativos
- **Taxa:** 5% Tebex + taxa do gateway utilizado

### Decisao do Checkout

```
Cliente seleciona metodo:
├── PIX           --> MercadoPago
├── Boleto        --> MercadoPago
├── Cartao BR     --> MercadoPago (melhor UX local)
├── Cartao Intl   --> Stripe
├── PayPal        --> Tebex
├── PaySafe       --> Tebex
├── Crypto        --> Tebex
└── Preferencia   --> Tebex (checkout familar para FiveM)
```

---

## Estrategia de Crescimento

### Fase 1: Lancamento (Mes 1-3)

- Lancar com 5-10 scripts de qualidade
- Oferecer trials gratuitos em 3 scripts populares
- Divulgar no Discord FiveM Brasil
- Cupom de lancamento (20% off)
- Pedir reviews e feedback

### Fase 2: Crescimento (Mes 3-6)

- Adicionar 2-3 scripts novos por mes
- Lancar subscription all-access
- Programa de indicacao (desconto por indicacao)
- Parcerias com servidores FiveM populares
- Conteudo no YouTube (showcases, tutoriais)

### Fase 3: Consolidacao (Mes 6-12)

- SEO organico (blog com tutoriais FiveM)
- Programa de afiliados
- Marketplace para desenvolvedores terceiros (futuro distante)
- Expansao para mercado internacional (EN, ES)
- Scripts exclusivos / bundles

---

## Metricas Chave (KPIs)

| Metrica | Target Mes 3 | Target Mes 6 | Target Mes 12 |
|---------|-------------|-------------|---------------|
| Clientes cadastrados | 100 | 500 | 2000 |
| Scripts no catalogo | 10 | 20 | 40 |
| MRR (Monthly Recurring Revenue) | R$ 500 | R$ 3.000 | R$ 10.000 |
| Taxa de conversao (visit -> compra) | 2% | 3% | 5% |
| Churn (subscription) | <15% | <10% | <8% |
| NPS (Net Promoter Score) | >30 | >50 | >60 |
| Licencas ativas | 50 | 300 | 1500 |

---

## Docs Relacionados

- [FEATURES.md](./FEATURES.md) -- O que sera construido
- [ROADMAP.md](./ROADMAP.md) -- Quando sera construido
- [LICENSING.md](./LICENSING.md) -- Tipos de licenca e precificacao
- [TEBEX.md](./TEBEX.md) -- Detalhes da integracao Tebex
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- Custos de infraestrutura detalhados
