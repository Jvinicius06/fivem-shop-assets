# Integracao Tebex

> Como a plataforma integra com Tebex como canal de venda e gateway de pagamento adicional.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Estrategia de Integracao](#estrategia-de-integracao)
- [Tebex Headless API](#tebex-headless-api)
- [Webhooks](#webhooks)
- [Fluxo de Compra via Tebex](#fluxo-de-compra-via-tebex)
- [Sincronizacao de Produtos](#sincronizacao-de-produtos)
- [Subscriptions via Tebex](#subscriptions-via-tebex)
- [Firestore Schema](#firestore-schema)
- [Cloud Functions](#cloud-functions)
- [Configuracao](#configuracao)

---

## Visao Geral

Tebex e o maior gateway de pagamento do ecossistema de game servers. Muitos donos de servidores FiveM ja tem conta Tebex e confiam na plataforma. Integrar com Tebex significa:

1. **Mais metodos de pagamento** -- Tebex oferece PayPal, cartoes, PaySafe, crypto, e metodos regionais
2. **Confianca do consumidor** -- checkout Tebex e familiar para a comunidade FiveM
3. **Maior alcance** -- clientes que preferem comprar via Tebex
4. **Complementar, nao substituir** -- Tebex e um gateway adicional, junto com Stripe e MercadoPago

### Arquitetura

```
                    +------------------+
                    |  Nossa Loja      |
                    |  (React SPA)       |
                    +--------+---------+
                             |
              +--------------+--------------+
              |              |              |
              v              v              v
         +--------+    +---------+    +--------+
         | Stripe |    |MercadoPago|  | Tebex  |
         |Checkout|    | Checkout |   |Headless|
         +---+----+    +----+-----+   +---+----+
             |              |             |
             v              v             v
         [webhook]     [webhook]     [webhook]
             |              |             |
             +-------+------+------+------+
                     |
                     v
            +------------------+
            | Cloud Function   |
            | onPaymentComplete|
            +--------+---------+
                     |
              +------+------+
              |             |
              v             v
         [Criar Order] [Criar License]
              |             |
              v             v
         [Git Access]  [Discord Notify]
```

Independente do gateway usado, o resultado e o mesmo: order + license + git access + Discord notification.

---

## Estrategia de Integracao

### Headless API (Recomendado)

Usar a **Tebex Headless API** para manter nosso frontend customizado enquanto usa Tebex como processador de pagamento. O cliente ve nossa loja, mas o checkout roda no Tebex.

**Vantagens:**
- UI/UX da nossa loja mantida
- Todos os metodos de pagamento do Tebex disponiveis
- Familiaridade do checkout Tebex para clientes FiveM
- Webhooks para automacao pos-compra

**Trade-off:**
- Tebex cobra 5% de taxa sobre a venda
- Menos controle sobre a experiencia de checkout
- Produtos precisam existir no painel Tebex tambem

### Quando Usar Cada Gateway

| Gateway | Quando Usar | Taxa |
|---------|------------|------|
| **Stripe** | Cartao internacional, clientes que preferem Stripe | ~3.5% |
| **MercadoPago** | PIX (BR), boleto, cartao nacional | 0.99-5% |
| **Tebex** | PayPal, PaySafe, crypto, clientes que confiam no Tebex | 5% + taxa gateway |

O cliente escolhe o gateway no checkout da nossa loja.

---

## Tebex Headless API

### Autenticacao

```
Base URL: https://headless.tebex.io/api/accounts/{publicToken}

Auth: HTTP Basic
  Username: {publicToken}
  Password: {privateKey}

Headers:
  Authorization: Basic {base64(publicToken:privateKey)}
  Content-Type: application/json
```

**Credenciais:** Obtidas em https://creator.tebex.io/developers/api-keys

### Endpoints Utilizados

| Metodo | Endpoint | Finalidade |
|--------|----------|------------|
| GET | `/accounts/{token}` | Info da webstore |
| GET | `/accounts/{token}/packages` | Listar pacotes (sync com nossos products) |
| POST | `/accounts/{token}/baskets` | Criar carrinho |
| POST | `/accounts/{token}/baskets/{ident}/packages` | Adicionar item ao carrinho |
| POST | `/accounts/{token}/baskets/{ident}/packages/remove` | Remover item |
| GET | `/accounts/{token}/baskets/{ident}` | Ver carrinho |
| POST | `/accounts/{token}/baskets/{ident}/coupons` | Aplicar cupom |

### Criar Basket (Carrinho)

```typescript
// services/tebex-service.ts

const TEBEX_BASE = `https://headless.tebex.io/api/accounts/${TEBEX_PUBLIC_TOKEN}`;

const headers = {
  'Authorization': `Basic ${Buffer.from(`${TEBEX_PUBLIC_TOKEN}:${TEBEX_PRIVATE_KEY}`).toString('base64')}`,
  'Content-Type': 'application/json',
};

export async function createTebexBasket(
  returnUrl: string,
  completeUrl: string,
): Promise<{ basketIdent: string; checkoutUrl: string }> {
  const response = await fetch(`${TEBEX_BASE}/baskets`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      return_url: returnUrl,      // URL apos cancelar
      complete_url: completeUrl,  // URL apos pagar
    }),
  });

  const data = await response.json();
  return {
    basketIdent: data.data.ident,
    checkoutUrl: data.data.links.checkout,
  };
}
```

### Adicionar Pacote ao Basket

```typescript
export async function addPackageToBasket(
  basketIdent: string,
  tebexPackageId: number,
  quantity: number = 1,
): Promise<void> {
  await fetch(`${TEBEX_BASE}/baskets/${basketIdent}/packages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      package_id: tebexPackageId,
      quantity,
    }),
  });
}
```

### Obter URL de Checkout

Apos adicionar todos os itens ao basket, redirecionar o cliente para `basket.links.checkout`.

---

## Webhooks

### Configuracao

No Tebex Creator Panel: **Developers > Webhooks > Endpoints**

**URL do nosso webhook:**
```
https://southamerica-east1-loja-fivem.cloudfunctions.net/api/v1/webhooks/tebex
```

### Eventos Monitorados

| Evento | Acao na Nossa Plataforma |
|--------|--------------------------|
| `payment.completed` | Criar order + gerar licenca + grant git + notify Discord |
| `payment.refunded` | Revogar licenca + remover git access + atualizar order |
| `payment.declined` | Logar evento, nao criar nada |
| `payment.dispute.opened` | Suspender licenca |
| `payment.dispute.won` | Reativar licenca |
| `payment.dispute.lost` | Revogar licenca |
| `recurring-payment.started` | Criar subscription license |
| `recurring-payment.renewed` | Renovar licenca (extends expiresAt) |
| `recurring-payment.ended` | Iniciar grace period -> expirar licenca |
| `recurring-payment.cancellation.requested` | Marcar para nao renovar |
| `validation.webhook` | Responder 200 (teste de configuracao) |

### Payload do Webhook

```json
{
  "id": "evt_abc123",
  "type": "payment.completed",
  "date": "2026-04-05T14:30:00.000000Z",
  "subject": {
    "transaction_id": "txn_123456",
    "status": {
      "id": "complete",
      "description": "Completed"
    },
    "payment_sequence": 1,
    "created_at": "2026-04-05T14:30:00.000000Z",
    "price": {
      "amount": 29.99,
      "currency": "BRL"
    },
    "price_paid": 29.99,
    "payment_method": {
      "name": "PayPal",
      "refundable": true
    },
    "fees": {
      "tax": 0.00,
      "gateway": 1.50
    },
    "customer": {
      "name": "Player",
      "email": "player@email.com",
      "ip": "185.220.10.45",
      "username": "Player#1234",
      "country": "BR",
      "postal_code": "01310-100"
    },
    "products": [
      {
        "id": 12345,
        "name": "Advanced Garage System",
        "quantity": 1,
        "price": 29.99,
        "expiration": null
      }
    ],
    "recurring_payment_reference": null,
    "decline_reason": null
  }
}
```

### Verificacao de Assinatura

**Critico:** Sempre verificar o header `X-Signature` para evitar webhooks forjados.

```typescript
import crypto from 'crypto';

export function verifyTebexSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string,
): boolean {
  // Tebex signature: HMAC-SHA256 de SHA256(rawBody)
  const bodyHash = crypto.createHash('sha256').update(rawBody).digest('hex');
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(bodyHash)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature),
  );
}
```

**Importante:** Usar o `rawBody` (string original), nao o JSON parsed. No Express:

```typescript
// Middleware para preservar raw body
app.use('/api/v1/webhooks/tebex', express.raw({ type: 'application/json' }));
```

---

## Fluxo de Compra via Tebex

```
[Cliente]              [Nossa Loja]           [Cloud Function]         [Tebex API]
    |                       |                        |                      |
    |-- Seleciona script -->|                        |                      |
    |-- Escolhe "Tebex" --->|                        |                      |
    |                       |-- POST /checkout ------>|                      |
    |                       |   {items, gateway:      |                      |
    |                       |    "tebex"}             |                      |
    |                       |                        |                      |
    |                       |                        |-- POST /baskets ---->|
    |                       |                        |<-- basketIdent ------|
    |                       |                        |                      |
    |                       |                        |-- POST /baskets/    |
    |                       |                        |   {ident}/packages ->|
    |                       |                        |<-- OK ---------------|
    |                       |                        |                      |
    |                       |<-- {checkoutUrl} ------|                      |
    |                       |                        |                      |
    |<-- Redirect Tebex ----|                        |                      |
    |                       |                        |                      |
    |-- Paga no Tebex ----->|                        |                      |
    |   (PayPal, card, etc) |                        |                      |
    |                       |                        |                      |
    |                       |      [Tebex Webhook: payment.completed]       |
    |                       |                        |<-- POST webhook -----|
    |                       |                        |                      |
    |                       |                        |-- Verify signature   |
    |                       |                        |-- Map Tebex product  |
    |                       |                        |   to our scriptId    |
    |                       |                        |-- Find/create user   |
    |                       |                        |   by email           |
    |                       |                        |                      |
    |                       |                        |-- Create order       |
    |                       |                        |-- Create license     |
    |                       |                        |-- Grant git access   |
    |                       |                        |-- Discord DM         |
    |                       |                        |-- Assign roles       |
    |                       |                        |                      |
    |<-- Redirect complete_url (pagina de sucesso)   |                      |
```

### Mapeamento de Produto

Cada script na nossa loja tem um `tebexPackageId` correspondente:

```
Firestore: products/{scriptId}
├── tebexPackageId: 12345          // ID do pacote no Tebex
├── tebexPackageUrl: "https://..."  // URL direta no Tebex (fallback)
└── ... (outros campos)
```

### Resolucao de Usuario no Webhook

O webhook do Tebex traz `customer.email` e `customer.username`. Precisamos encontrar o usuario na nossa plataforma:

```typescript
async function resolveUser(tebexCustomer: TebexCustomer): Promise<string> {
  // 1. Buscar por email
  const byEmail = await db.collection('users')
    .where('email', '==', tebexCustomer.email)
    .limit(1)
    .get();

  if (!byEmail.empty) {
    return byEmail.docs[0].id;
  }

  // 2. Buscar por Discord username (Tebex pode ter o Discord)
  const byDiscord = await db.collection('users')
    .where('discordUsername', '==', tebexCustomer.username)
    .limit(1)
    .get();

  if (!byDiscord.empty) {
    return byDiscord.docs[0].id;
  }

  // 3. Criar usuario novo (sera convidado a linkar conta depois)
  const uid = `tebex_${crypto.randomBytes(8).toString('hex')}`;
  await db.doc(`users/${uid}`).set({
    email: tebexCustomer.email,
    displayName: tebexCustomer.name || tebexCustomer.username,
    role: 'customer',
    source: 'tebex',
    tebexUsername: tebexCustomer.username,
    createdAt: FieldValue.serverTimestamp(),
    lastLoginAt: FieldValue.serverTimestamp(),
  });

  return uid;
}
```

---

## Sincronizacao de Produtos

Os produtos existem em dois lugares:
1. **Nosso Firestore** -- fonte da verdade (preco, descricao, licenca config)
2. **Tebex Dashboard** -- necessario para o checkout funcionar

### Sync Manual (Recomendado Inicialmente)

1. Admin cria o script no nosso dashboard
2. Admin cria o pacote correspondente no Tebex Creator Panel
3. Admin salva o `tebexPackageId` no nosso dashboard

### Sync Automatico (Futuro)

Cloud Function que usa a Tebex API para manter pacotes sincronizados:

```typescript
// Futuro: sync automatico via Tebex API (packages sao gerenciados no dashboard Tebex)
// A Headless API lista packages mas nao permite criar/editar
// Para automacao completa, usar a Plugin API ou manter sync manual
```

### Regras de Sync

- **Preco:** Nosso dashboard e a fonte da verdade. Manter preco igual no Tebex manualmente.
- **Nome/Descricao:** Manter consistente manualmente.
- **Disponibilidade:** Se arquivar script no nosso dashboard, desativar pacote no Tebex tambem.

---

## Subscriptions via Tebex

Tebex suporta pagamentos recorrentes nativamente.

### Eventos

```
recurring-payment.started   --> Criar license type: subscription_monthly/yearly
recurring-payment.renewed   --> Atualizar license.expiresAt (extends)
recurring-payment.ended     --> Iniciar grace period -> expirar licenca
recurring-payment.cancellation.requested --> Marcar licenca para nao renovar
```

### Payload de Renewal

```json
{
  "type": "recurring-payment.renewed",
  "subject": {
    "transaction_id": "txn_789",
    "recurring_payment_reference": "sub_abc123",
    "payment_sequence": 3,
    "price": { "amount": 49.00, "currency": "BRL" },
    "customer": { "email": "player@email.com" },
    "products": [{ "id": 99999, "name": "All-Access Monthly" }]
  }
}
```

### Tratamento

```typescript
async function handleRecurringRenewed(payload: TebexWebhook): Promise<void> {
  const reference = payload.subject.recurring_payment_reference;

  // Encontrar licenca pela referencia Tebex
  const licenses = await db.collection('licenses')
    .where('tebexSubscriptionRef', '==', reference)
    .where('status', '==', 'active')
    .get();

  for (const doc of licenses.docs) {
    const license = doc.data();
    const newExpiry = calculateNewExpiry(license.type); // +30 ou +365 dias

    await doc.ref.update({
      expiresAt: newExpiry,
      graceUntil: null,
      lastValidatedAt: null, // Forcar revalidacao
    });

    // Log audit
    await logLicenseEvent(doc.id, 'license_renewed', {
      tebexTransaction: payload.subject.transaction_id,
      newExpiry: newExpiry.toDate().toISOString(),
    });
  }
}
```

---

## Firestore Schema

### Campos Adicionais em products/{scriptId}

```
products/{scriptId}
├── tebexPackageId: number | null     // ID do pacote no Tebex
├── tebexPackageUrl: string | null    // URL direta (fallback)
└── ... (campos existentes)
```

### Campos Adicionais em orders/{orderId}

```
orders/{orderId}
├── paymentMethod: "stripe" | "mercadopago" | "tebex"   // Atualizado
├── tebexTransactionId: string | null    // txn_123456
├── tebexBasketIdent: string | null      // Ident do basket
└── ... (campos existentes)
```

### Campos Adicionais em licenses/{licenseId}

```
licenses/{licenseId}
├── tebexSubscriptionRef: string | null  // Para subscriptions Tebex
└── ... (campos existentes)
```

### Nova Collection: tebexMappings/{tebexPackageId}

Reverse lookup rapido: Tebex package ID -> nosso scriptId.

```
tebexMappings/{tebexPackageId}
├── scriptId: string         // "advanced-garage"
├── licenseType: string      // "per_account"
├── maxActivations: number   // 3
└── syncedAt: Timestamp
```

---

## Cloud Functions

### Webhook Handler

```typescript
// api/webhooks/tebex.ts

import { onRequest } from 'firebase-functions/v2/https';

export const tebexWebhook = onRequest(
  { region: 'southamerica-east1' },
  async (req, res) => {
    // 1. Verificar metodo
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    // 2. Verificar assinatura
    const signature = req.headers['x-signature'] as string;
    const rawBody = req.rawBody?.toString() || '';

    if (!verifyTebexSignature(rawBody, signature, TEBEX_WEBHOOK_SECRET)) {
      logger.warn('Invalid Tebex webhook signature');
      res.status(403).send('Invalid signature');
      return;
    }

    // 3. Parsear payload
    const payload: TebexWebhook = JSON.parse(rawBody);
    logger.info('Tebex webhook received', { type: payload.type });

    // 4. Processar por tipo
    switch (payload.type) {
      case 'payment.completed':
        await handlePaymentCompleted(payload);
        break;
      case 'payment.refunded':
        await handlePaymentRefunded(payload);
        break;
      case 'payment.dispute.opened':
        await handleDisputeOpened(payload);
        break;
      case 'payment.dispute.lost':
        await handleDisputeLost(payload);
        break;
      case 'recurring-payment.started':
        await handleRecurringStarted(payload);
        break;
      case 'recurring-payment.renewed':
        await handleRecurringRenewed(payload);
        break;
      case 'recurring-payment.ended':
        await handleRecurringEnded(payload);
        break;
      case 'validation.webhook':
        // Teste de webhook -- responder OK
        break;
      default:
        logger.warn('Unhandled Tebex webhook type', { type: payload.type });
    }

    res.status(200).send('OK');
  },
);
```

### Payment Completed Handler

```typescript
async function handlePaymentCompleted(payload: TebexWebhook): Promise<void> {
  const { subject } = payload;

  // 1. Resolver usuario
  const userId = await resolveUser(subject.customer);

  // 2. Para cada produto no pagamento
  for (const product of subject.products) {
    // 3. Mapear Tebex package -> nosso script
    const mapping = await db.doc(`tebexMappings/${product.id}`).get();
    if (!mapping.exists) {
      logger.error('Tebex package not mapped', { packageId: product.id });
      continue;
    }
    const { scriptId, licenseType, maxActivations } = mapping.data()!;

    // 4. Criar order
    const orderId = db.collection('orders').doc().id;
    await db.doc(`orders/${orderId}`).set({
      userId,
      items: [{
        scriptId,
        scriptName: product.name,
        price: Math.round(product.price * 100), // centavos
        licenseType,
      }],
      total: Math.round(subject.price_paid * 100),
      currency: subject.price.currency,
      paymentMethod: 'tebex',
      paymentIntentId: subject.transaction_id,
      tebexTransactionId: subject.transaction_id,
      status: 'paid',
      createdAt: FieldValue.serverTimestamp(),
      paidAt: FieldValue.serverTimestamp(),
    });

    // 5. Gerar licenca (mesma logica de Stripe/MercadoPago)
    await licenseService.createLicense({
      ownerUid: userId,
      scriptId,
      orderId,
      type: licenseType,
      maxActivations,
    });
  }

  // 6. Triggers (onOrderPaid) cuidam de git access + Discord notify
}
```

### Checkout Endpoint Atualizado

```typescript
// api/checkout.ts -- adicionar case 'tebex'

case 'tebex': {
  // 1. Criar basket
  const { basketIdent, checkoutUrl } = await tebexService.createTebexBasket(
    `${APP_URL}/checkout/cancel`,
    `${APP_URL}/checkout/success`,
  );

  // 2. Adicionar cada item
  for (const item of validatedItems) {
    const product = await db.doc(`products/${item.scriptId}`).get();
    const tebexPackageId = product.data()?.tebexPackageId;

    if (!tebexPackageId) {
      throw new AppError('TEBEX_NOT_CONFIGURED', 'Script not available via Tebex', 400);
    }

    await tebexService.addPackageToBasket(basketIdent, tebexPackageId);
  }

  // 3. Retornar URL de checkout
  return res.json({
    checkoutUrl,
    sessionId: basketIdent,
    orderId: null, // Order criada no webhook
    gateway: 'tebex',
  });
}
```

---

## Configuracao

### Secrets Adicionais

| Secret | Descricao |
|--------|-----------|
| `TEBEX_PUBLIC_TOKEN` | Token publico da Headless API |
| `TEBEX_PRIVATE_KEY` | Chave privada da Headless API |
| `TEBEX_WEBHOOK_SECRET` | Secret para verificar webhooks |
| `TEBEX_SERVER_SECRET` | Secret da Plugin API (opcional) |

### Setup no Tebex Creator Panel

1. **Criar conta:** https://creator.tebex.io
2. **Criar webstore** para FiveM
3. **Criar pacotes** correspondentes aos scripts da loja
4. **Gerar API keys:** Developers > API Keys
5. **Configurar webhook:** Developers > Webhooks > Endpoints
   - URL: `https://.../api/v1/webhooks/tebex`
   - Selecionar todos os eventos de payment e recurring-payment
6. **Anotar IDs** dos pacotes criados
7. **Mapear** cada pacote no nosso admin dashboard (salvar tebexPackageId)

### Setup no Firebase

```bash
firebase functions:secrets:set TEBEX_PUBLIC_TOKEN
firebase functions:secrets:set TEBEX_PRIVATE_KEY
firebase functions:secrets:set TEBEX_WEBHOOK_SECRET
```

---

## Consideracoes

### Taxas

| Gateway | Taxa | Quando Usar |
|---------|------|------------|
| Stripe | ~3.5% | Cartao internacional |
| MercadoPago | 0.99-5% | PIX / cartao BR |
| Tebex | 5% + taxa do gateway | PayPal, PaySafe, crypto, preferencia do cliente |

Tebex e o mais caro, mas oferece metodos unicos (PaySafe, crypto) e a confianca da comunidade FiveM.

### Limitacoes

- **Produtos criados manualmente** -- a Headless API lista mas nao cria pacotes. Sync manual necessario.
- **Preco deve ser consistente** -- manter preco igual no Tebex e na nossa loja.
- **Resolucao de usuario** -- webhook traz email/username, nao nosso Firebase UID. Precisa de lookup.
- **Dupla compra** -- se cliente comprar direto no Tebex (nao via nossa loja), o webhook ainda cria a licenca corretamente.

### Vantagens

- **Fallback robusto** -- se Stripe ou MercadoPago tiver problema, Tebex funciona
- **PayPal** -- muitos clientes internacionais preferem PayPal, que o Tebex suporta nativamente
- **Confianca** -- checkout Tebex e reconhecido pela comunidade FiveM
- **Subscriptions built-in** -- Tebex gerencia billing recorrente, nos so processamos webhooks

---

## Docs Relacionados

- [API.md](./API.md) -- Endpoint de checkout e webhook
- [DATABASE.md](./DATABASE.md) -- Schema atualizado com campos Tebex
- [LICENSING.md](./LICENSING.md) -- Criacao de licenca on payment
- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Tebex como servico externo
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- Secrets do Tebex
- [BUSINESS_PLAN.md](./BUSINESS_PLAN.md) -- Comparativo de taxas
