# API Reference

> Documentacao completa dos endpoints da API (Firebase Cloud Functions).

---

## Sumario

- [Visao Geral](#visao-geral)
- [Autenticacao](#autenticacao)
- [Formato de Erro](#formato-de-erro)
- [Paginacao](#paginacao)
- [Rate Limiting](#rate-limiting)
- [Endpoints Publicos](#endpoints-publicos)
- [Endpoints Autenticados](#endpoints-autenticados)
- [Endpoints Admin](#endpoints-admin)
- [Webhooks](#webhooks)

---

## Visao Geral

**Base URL:**
```
Production: https://southamerica-east1-loja-fivem.cloudfunctions.net/api/v1
Staging:    https://southamerica-east1-loja-fivem-staging.cloudfunctions.net/api/v1
```

**Content-Type:** `application/json` para todos os endpoints.

**Funcoes separadas:**
- `api` -- Express router com todos os endpoints exceto validate
- `validateLicense` -- Funcao isolada para validacao de licencas (scaling independente)

---

## Autenticacao

### Bearer Token (Firebase ID Token)

Endpoints autenticados requerem header:
```
Authorization: Bearer <firebase_id_token>
```

### Sem Auth

Endpoints publicos e `/validate` nao requerem autenticacao.

### Admin

Endpoints admin requerem Bearer token + custom claim `role: 'admin'` ou `role: 'superadmin'`.

---

## Formato de Erro

Todos os erros seguem o mesmo formato:

```json
{
  "error": {
    "code": "LICENSE_NOT_FOUND",
    "message": "Nenhuma licenca encontrada com a chave fornecida.",
    "status": 404
  }
}
```

### Codigos de Erro Comuns

| Code | Status | Descricao |
|------|--------|-----------|
| `UNAUTHORIZED` | 401 | Token ausente ou invalido |
| `FORBIDDEN` | 403 | Sem permissao para esta acao |
| `NOT_FOUND` | 404 | Recurso nao encontrado |
| `VALIDATION_ERROR` | 400 | Input invalido (detalhes no message) |
| `RATE_LIMITED` | 429 | Muitas requests |
| `INTERNAL_ERROR` | 500 | Erro interno do servidor |

---

## Paginacao

Endpoints de listagem usam **cursor-based pagination** (Firestore nao suporta offset eficiente):

```
GET /api/v1/scripts?limit=20&startAfter=<lastDocId>
```

Response inclui:

```json
{
  "data": [...],
  "pagination": {
    "hasMore": true,
    "lastId": "script_abc123"
  }
}
```

---

## Rate Limiting

| Grupo | Limite | Janela |
|-------|--------|--------|
| Publico (sem auth) | 30 req | 1 min / IP |
| Autenticado | 120 req | 1 min / user |
| `/validate` | 60 req | 1 min / IP |
| `/checkout` | 5 req | 1 min / user |
| Admin | 120 req | 1 min / user |
| Auth endpoints | 10 req | 1 min / IP |

Headers de rate limit na response:
```
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 115
X-RateLimit-Reset: 1712345678
```

---

## Endpoints Publicos

### GET /scripts

Lista scripts publicados.

**Query params:**
| Param | Tipo | Default | Descricao |
|-------|------|---------|-----------|
| `limit` | number | 20 | Items por pagina (max 50) |
| `startAfter` | string | - | Cursor de paginacao |
| `category` | string | - | Filtrar por categoria |
| `framework` | string | - | Filtrar por framework (esx, qbcore, etc) |
| `search` | string | - | Busca por nome/descricao |
| `sort` | string | `createdAt` | `createdAt \| price \| rating \| downloads` |
| `order` | string | `desc` | `asc \| desc` |

**Response 200:**
```json
{
  "data": [
    {
      "id": "advanced-garage",
      "name": "Advanced Garage System",
      "slug": "advanced-garage",
      "shortDescription": "Sistema avancado de garagem com UI moderna",
      "price": 2999,
      "currency": "BRL",
      "category": "vehicles",
      "frameworks": ["esx", "qbcore"],
      "media": {
        "thumbnail": "https://storage.googleapis.com/...",
        "screenshots": ["..."]
      },
      "version": "2.1.0",
      "averageRating": 4.7,
      "reviewCount": 23,
      "downloadCount": 156
    }
  ],
  "pagination": {
    "hasMore": true,
    "lastId": "advanced-garage"
  }
}
```

---

### GET /scripts/:slug

Detalhe de um script.

**Response 200:**
```json
{
  "id": "advanced-garage",
  "name": "Advanced Garage System",
  "slug": "advanced-garage",
  "description": "# Advanced Garage\n\nSistema completo de garagem...",
  "shortDescription": "Sistema avancado de garagem com UI moderna",
  "price": 2999,
  "currency": "BRL",
  "category": "vehicles",
  "tags": ["garage", "vehicles", "nui"],
  "frameworks": ["esx", "qbcore"],
  "media": {
    "thumbnail": "https://storage.googleapis.com/...",
    "screenshots": ["...", "..."],
    "videoUrl": "https://youtube.com/watch?v=..."
  },
  "version": "2.1.0",
  "changelog": [
    {
      "version": "2.1.0",
      "date": "2026-04-01T00:00:00Z",
      "notes": "- Fix: duplicacao de veiculos\n- Add: suporte QBox"
    }
  ],
  "dependencies": [],
  "averageRating": 4.7,
  "reviewCount": 23,
  "downloadCount": 156,
  "licenseType": "perpetual",
  "maxServers": 3,
  "trialDurationDays": 7
}
```

---

### POST /validate

**Funcao separada** -- `validateLicense` (nao faz parte do Express router).

Validacao de licenca chamada por servidores FiveM.

**Request:**
```json
{
  "licenseKey": "LIC-ADVG-a1b2c3d4e5f6g7h8",
  "cfxLicense": "cfxk_xxxxxxxxxxxxxxxxxxxx_xxxxxx",
  "serverIp": "185.220.10.45:30120",
  "resourceName": "advanced-garage",
  "clientVersion": "2.1.0",
  "nonce": "abc123def456"
}
```

**Response 200 (valido):**
```json
{
  "valid": true,
  "status": "active",
  "expiresAt": "2027-04-05T00:00:00Z",
  "latestVersion": "2.2.0",
  "remoteConfig": {
    "maxVehicles": 50,
    "priceMultiplier": 1.0
  },
  "signature": "hmac_sha256_value",
  "nonceEcho": "abc123def456"
}
```

**Response 200 (invalido):**
```json
{
  "valid": false,
  "status": "invalid",
  "message": "License not bound to this server",
  "errorCode": "BINDING_MISMATCH"
}
```

**Response 429 (rate limited):**
```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many validation requests",
    "retryAfter": 60
  }
}
```

Ver [LICENSING.md](./LICENSING.md) para o fluxo completo de validacao.

---

### GET /auth/discord

Inicia o fluxo de Discord OAuth. Redireciona para o Discord.

---

### GET /auth/discord/callback

Callback do Discord OAuth. Retorna Firebase custom token.

**Query params:** `code`, `state` (gerados pelo Discord)

**Response 200:**
```json
{
  "customToken": "eyJhbGciOiJS...",
  "user": {
    "uid": "discord_123456789",
    "displayName": "Player",
    "discordId": "123456789012345678",
    "role": "customer"
  }
}
```

Ver [AUTHENTICATION.md](./AUTHENTICATION.md) para o fluxo completo.

---

## Endpoints Autenticados

> Requerem `Authorization: Bearer <firebase_id_token>`

### GET /me

Retorna perfil do usuario autenticado.

**Response 200:**
```json
{
  "uid": "discord_123456789",
  "email": "player@email.com",
  "displayName": "Player",
  "avatarUrl": "https://cdn.discordapp.com/...",
  "discordId": "123456789012345678",
  "discordUsername": "player",
  "githubUsername": "player-gh",
  "role": "customer",
  "preferredLocale": "pt-BR",
  "totalSpent": 8999,
  "purchaseCount": 3
}
```

---

### PATCH /me

Atualiza perfil do usuario.

**Request:**
```json
{
  "githubUsername": "player-gh",
  "preferredLocale": "en"
}
```

**Campos atualizaveis:** `githubUsername`, `preferredLocale`, `displayName`

---

### GET /me/orders

Lista pedidos do usuario.

**Query params:** `limit`, `startAfter`, `status`

---

### GET /me/licenses

Lista licencas do usuario.

**Query params:** `limit`, `startAfter`, `status`, `scriptId`

**Response 200:**
```json
{
  "data": [
    {
      "id": "lic_abc123",
      "keyPrefix": "LIC-ADVG",
      "scriptId": "advanced-garage",
      "scriptName": "Advanced Garage System",
      "status": "active",
      "type": "per_account",
      "maxActivations": 3,
      "currentActivationCount": 1,
      "activations": [
        {
          "id": "act_xyz",
          "serverIp": "185.220.10.45:30120",
          "hostname": "Meu Server RP",
          "isActive": true,
          "lastSeenAt": "2026-04-05T10:30:00Z"
        }
      ],
      "expiresAt": null,
      "createdAt": "2026-03-01T00:00:00Z"
    }
  ],
  "pagination": { "hasMore": false, "lastId": "lic_abc123" }
}
```

---

### POST /me/licenses/:licenseId/bind

Ativa licenca em um servidor.

**Request:**
```json
{
  "cfxLicense": "cfxk_xxxxxxxxxxxxxxxxxxxx_xxxxxx",
  "serverIp": "185.220.10.45:30120",
  "hostname": "Meu Server RP"
}
```

**Response 201:**
```json
{
  "activationId": "act_xyz",
  "message": "License activated on server"
}
```

**Erros:**
- 409: `MAX_ACTIVATIONS_REACHED` -- limite de servidores atingido
- 400: `ALREADY_BOUND` -- ja ativada neste servidor

---

### DELETE /me/licenses/:licenseId/bind/:activationId

Remove uma ativacao.

**Response 200:**
```json
{
  "message": "Activation removed"
}
```

---

### POST /checkout

Cria sessao de checkout (Stripe ou MercadoPago).

**Request:**
```json
{
  "items": [
    {
      "scriptId": "advanced-garage",
      "licenseType": "per_account"
    }
  ],
  "paymentMethod": "stripe",
  "couponCode": "LAUNCH20",
  "currency": "BRL"
}
```

**Response 200:**
```json
{
  "checkoutUrl": "https://checkout.stripe.com/c/pay/...",
  "sessionId": "cs_xxx",
  "orderId": "ord_abc123"
}
```

---

### GET /me/downloads/:scriptId

Gera URL de download assinada (5 min TTL).

**Query params:** `version` (opcional, default: latest)

**Response 200:**
```json
{
  "downloadUrl": "https://storage.googleapis.com/...?token=...",
  "version": "2.1.0",
  "expiresIn": 300
}
```

---

### GET /me/git-access/:scriptId

Retorna instrucoes de acesso git.

**Response 200:**
```json
{
  "repoUrl": "https://github.com/loja-fivem-scripts/advanced-garage",
  "accessStatus": "granted",
  "instructions": "git clone https://github.com/loja-fivem-scripts/advanced-garage.git"
}
```

**Response 403:** se usuario nao tem githubUsername configurado ou licenca invalida.

---

## Endpoints Admin

> Requerem Bearer token + role `admin` ou `superadmin`

### Scripts

| Metodo | Path | Descricao |
|--------|------|-----------|
| POST | `/admin/scripts` | Criar script |
| PATCH | `/admin/scripts/:id` | Atualizar script |
| DELETE | `/admin/scripts/:id` | Arquivar script (soft delete) |
| POST | `/admin/scripts/:id/release` | Publicar nova versao |

### Clientes

| Metodo | Path | Descricao |
|--------|------|-----------|
| GET | `/admin/customers` | Listar clientes |
| GET | `/admin/customers/:uid` | Detalhe do cliente |
| PATCH | `/admin/customers/:uid` | Atualizar cliente (ban, role) |

### Licencas

| Metodo | Path | Descricao |
|--------|------|-----------|
| GET | `/admin/licenses` | Listar todas as licencas |
| GET | `/admin/licenses/:id` | Detalhe da licenca |
| PATCH | `/admin/licenses/:id` | Atualizar licenca (status) |
| POST | `/admin/licenses/:id/revoke` | Revogar licenca |
| POST | `/admin/licenses/generate` | Gerar licenca manualmente |

### POST /admin/licenses/generate

```json
{
  "userId": "discord_123456789",
  "scriptId": "advanced-garage",
  "type": "per_account",
  "maxActivations": 3,
  "expiresAt": null
}
```

### Pedidos

| Metodo | Path | Descricao |
|--------|------|-----------|
| GET | `/admin/orders` | Listar pedidos |
| GET | `/admin/orders/:id` | Detalhe do pedido |
| POST | `/admin/orders/:id/refund` | Estornar pedido |

### Cupons

| Metodo | Path | Descricao |
|--------|------|-----------|
| GET | `/admin/coupons` | Listar cupons |
| POST | `/admin/coupons` | Criar cupom |
| PATCH | `/admin/coupons/:code` | Atualizar cupom |
| DELETE | `/admin/coupons/:code` | Desativar cupom |

### Analytics

| Metodo | Path | Descricao |
|--------|------|-----------|
| GET | `/admin/analytics/overview` | Dashboard resumo |
| GET | `/admin/analytics/revenue?from=&to=` | Receita no periodo |
| GET | `/admin/analytics/scripts` | Performance por script |

---

## Webhooks

### POST /webhooks/stripe

Recebe eventos do Stripe. Verificacao de assinatura obrigatoria.

**Eventos tratados:**
| Evento | Acao |
|--------|------|
| `checkout.session.completed` | Criar order + licenca |
| `invoice.paid` | Renovar subscription |
| `invoice.payment_failed` | Iniciar grace period |
| `customer.subscription.deleted` | Expirar licenca |
| `charge.dispute.created` | Suspender licenca |
| `charge.refunded` | Revogar licenca + remover git access |

### POST /webhooks/mercadopago

Recebe notificacoes do MercadoPago. Verificacao de assinatura.

**Eventos tratados:**
| Evento | Acao |
|--------|------|
| `payment.approved` | Criar order + licenca |
| `payment.refunded` | Revogar licenca |

### POST /webhooks/tebex

Recebe webhooks do Tebex. Verificacao via header `X-Signature` (HMAC-SHA256).

**Eventos tratados:**
| Evento | Acao |
|--------|------|
| `payment.completed` | Criar order + licenca + git access + Discord notify |
| `payment.refunded` | Revogar licenca + remover git access |
| `payment.dispute.opened` | Suspender licenca |
| `payment.dispute.lost` | Revogar licenca |
| `recurring-payment.started` | Criar subscription license |
| `recurring-payment.renewed` | Estender expiresAt da licenca |
| `recurring-payment.ended` | Iniciar grace period -> expirar |
| `validation.webhook` | Responder 200 (teste) |

Ver [TEBEX.md](./TEBEX.md) para detalhes do payload e verificacao de assinatura.

---

## Docs Relacionados

- [AUTHENTICATION.md](./AUTHENTICATION.md) -- Detalhes de auth e OAuth
- [DATABASE.md](./DATABASE.md) -- Schema das collections
- [LICENSING.md](./LICENSING.md) -- Fluxo de validacao detalhado
- [TEBEX.md](./TEBEX.md) -- Integracao Tebex (Headless API, webhooks)
- [CODESTYLE.md](./CODESTYLE.md) -- Convencoes de codigo para handlers
