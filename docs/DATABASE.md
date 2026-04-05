# Database Schema (Firestore)

> Schema completo do Cloud Firestore -- collections, campos, tipos, indexes e security rules.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Collections](#collections)
- [Indexes Compostos](#indexes-compostos)
- [TTL Policies](#ttl-policies)
- [Security Rules](#security-rules)
- [Convencoes](#convencoes)

---

## Visao Geral

```
firestore-root/
├── users/{uid}
├── discordLinks/{discordId}
├── products/{scriptId}
│   └── versions/{versionTag}        (subcollection)
│   └── reviews/{reviewId}           (subcollection)
├── orders/{orderId}
├── licenses/{licenseId}
│   └── activations/{activationId}   (subcollection)
├── licenseEvents/{eventId}           (audit log, append-only)
├── tickets/{ticketId}
│   └── messages/{messageId}          (subcollection)
├── coupons/{couponCode}
├── validationCache/{cacheKey}        (TTL auto-delete)
├── rateLimits/{compositeKey}
├── tebexMappings/{tebexPackageId}    (reverse lookup Tebex -> script)
└── analytics/{dateString}            (daily aggregates)
```

---

## Collections

### users/{uid}

> Perfil do usuario. `uid` = Firebase Auth UID.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `email` | `string` | Email do usuario |
| `displayName` | `string` | Nome de exibicao |
| `avatarUrl` | `string \| null` | URL do avatar (Discord ou upload) |
| `discordId` | `string \| null` | Discord user ID (snowflake) |
| `discordUsername` | `string \| null` | Username do Discord |
| `githubUsername` | `string \| null` | Username do GitHub (para git access) |
| `role` | `string` | `'customer' \| 'admin' \| 'superadmin'` |
| `subscription` | `map` | Dados da subscription ativa |
| `subscription.active` | `boolean` | Se tem subscription ativa |
| `subscription.plan` | `string \| null` | `'monthly' \| 'yearly' \| null` |
| `subscription.stripeCustomerId` | `string \| null` | ID do cliente no Stripe |
| `subscription.stripeSubscriptionId` | `string \| null` | ID da subscription no Stripe |
| `subscription.currentPeriodEnd` | `Timestamp \| null` | Fim do periodo atual |
| `preferredLocale` | `string` | `'pt-BR' \| 'en'` -- idioma preferido |
| `totalSpent` | `number` | Total gasto em centavos (denormalizado) |
| `purchaseCount` | `number` | Total de compras (denormalizado) |
| `banned` | `boolean` | Se esta banido |
| `banReason` | `string \| null` | Motivo do ban |
| `createdAt` | `Timestamp` | Data de criacao |
| `lastLoginAt` | `Timestamp` | Ultimo login |

---

### discordLinks/{discordId}

> Reverse lookup: Discord ID -> Firebase UID. Permite o bot encontrar o usuario rapidamente.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `firebaseUid` | `string` | UID do Firebase Auth |
| `linkedAt` | `Timestamp` | Quando vinculou |

---

### products/{scriptId}

> Catalogo de scripts da loja.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `name` | `string` | Nome do script ("Advanced Garage System") |
| `slug` | `string` | URL-friendly, unico ("advanced-garage") |
| `description` | `string` | Descricao completa (Markdown) |
| `shortDescription` | `string` | Resumo em 1 linha |
| `price` | `number` | Preco em centavos (2999 = R$29.99) |
| `currency` | `string` | `'BRL' \| 'USD'` |
| `category` | `string` | `'vehicles' \| 'jobs' \| 'ui' \| 'admin' \| 'economy' \| 'misc'` |
| `tags` | `string[]` | Tags livres para busca |
| `frameworks` | `string[]` | `['esx', 'qbcore', 'qbox', 'standalone']` |
| `status` | `string` | `'draft' \| 'published' \| 'archived'` |
| `media.thumbnail` | `string` | URL da thumbnail (Firebase Storage) |
| `media.screenshots` | `string[]` | URLs das screenshots |
| `media.videoUrl` | `string \| null` | URL de video embed (YouTube) |
| `version` | `string` | Versao atual ("2.1.0") |
| `changelog` | `array` | Ultimas N entradas do changelog |
| `changelog[].version` | `string` | Versao |
| `changelog[].date` | `Timestamp` | Data do release |
| `changelog[].notes` | `string` | Notas (Markdown) |
| `dependencies` | `string[]` | IDs de scripts que este requer |
| `gitRepoName` | `string` | Nome do repo GitHub ("advanced-garage") |
| `downloadCount` | `number` | Downloads totais (denormalizado) |
| `averageRating` | `number` | Media 1-5 (denormalizado) |
| `reviewCount` | `number` | Total de reviews (denormalizado) |
| `licenseType` | `string` | `'perpetual' \| 'subscription'` |
| `maxServers` | `number` | Max servers por licenca (default: 1) |
| `maxTransfers` | `number` | Max transfers por licenca (default: 2) |
| `trialDurationDays` | `number \| null` | Duracao do trial (null = sem trial) |
| `gracePeriodDays` | `number` | Grace period apos expiracao (default: 3) |
| `tebexPackageId` | `number \| null` | ID do pacote correspondente no Tebex |
| `discordRoleId` | `string \| null` | Role Discord dos compradores |
| `discordChannelId` | `string \| null` | Canal de suporte do script |
| `isActive` | `boolean` | Se esta ativo na loja |
| `createdAt` | `Timestamp` | Criacao |
| `updatedAt` | `Timestamp` | Ultima atualizacao |

#### products/{scriptId}/versions/{versionTag}

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `tag` | `string` | Tag da versao ("v2.1.0") |
| `githubReleaseId` | `string` | ID do release no GitHub |
| `changelog` | `string` | Notas desta versao (Markdown) |
| `minFivemBuild` | `number` | Build minimo do FiveM |
| `isLatest` | `boolean` | Se e a versao mais recente |
| `isDeprecated` | `boolean` | Se esta deprecada |
| `artifactSha256` | `string` | Hash do artefato distribuido |
| `releasedAt` | `Timestamp` | Data do release |

#### products/{scriptId}/reviews/{reviewId}

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `userId` | `string` | UID do autor |
| `displayName` | `string` | Nome denormalizado |
| `rating` | `number` | Nota 1-5 |
| `comment` | `string` | Texto da review |
| `createdAt` | `Timestamp` | Criacao |
| `updatedAt` | `Timestamp` | Edicao |

---

### orders/{orderId}

> Pedidos de compra.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `userId` | `string` | UID do comprador |
| `items` | `array` | Itens do pedido |
| `items[].scriptId` | `string` | ID do script |
| `items[].scriptName` | `string` | Nome denormalizado |
| `items[].price` | `number` | Preco no momento da compra (centavos) |
| `items[].licenseType` | `string` | Tipo de licenca comprada |
| `subtotal` | `number` | Subtotal em centavos |
| `discount` | `number` | Desconto aplicado (centavos) |
| `total` | `number` | Total final (centavos) |
| `currency` | `string` | `'BRL' \| 'USD'` |
| `couponCode` | `string \| null` | Cupom usado |
| `paymentMethod` | `string` | `'stripe' \| 'mercadopago' \| 'tebex'` |
| `paymentIntentId` | `string` | ID do pagamento no gateway |
| `tebexTransactionId` | `string \| null` | Transaction ID do Tebex (se gateway == tebex) |
| `status` | `string` | `'pending' \| 'paid' \| 'refunded' \| 'disputed'` |
| `licenseKeys` | `string[]` | IDs das licencas geradas |
| `createdAt` | `Timestamp` | Criacao do pedido |
| `paidAt` | `Timestamp \| null` | Quando foi pago |

---

### licenses/{licenseId}

> Licencas de uso dos scripts. `licenseId` = auto-generated.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `key` | `string` | Hash HMAC-SHA256 da chave (nunca plaintext) |
| `keyPrefix` | `string` | Primeiros 8 chars da chave (para exibicao: "LIC-ADVG...") |
| `ownerUid` | `string` | UID do dono |
| `scriptId` | `string` | ID do script |
| `orderId` | `string` | ID do pedido que gerou |
| `status` | `string` | `'active' \| 'expired' \| 'suspended' \| 'revoked'` |
| `type` | `string` | `'per_server' \| 'per_account' \| 'subscription_monthly' \| 'subscription_yearly' \| 'lifetime' \| 'trial'` |
| `maxActivations` | `number` | Quantos servers podem usar (1 para per_server/trial) |
| `currentActivationCount` | `number` | Ativacoes atuais (denormalizado) |
| `maxTransfers` | `number` | Transferencias permitidas |
| `transferCount` | `number` | Transferencias ja feitas |
| `createdAt` | `Timestamp` | Criacao |
| `activatedAt` | `Timestamp \| null` | Primeira ativacao |
| `expiresAt` | `Timestamp \| null` | Expiracao (null para lifetime/perpetual) |
| `graceUntil` | `Timestamp \| null` | Fim do grace period |
| `suspendedAt` | `Timestamp \| null` | Quando foi suspensa |
| `suspendedReason` | `string \| null` | Motivo da suspensao |
| `revokedAt` | `Timestamp \| null` | Quando foi revogada |
| `revokedReason` | `string \| null` | Motivo da revogacao |
| `stripeSubscriptionId` | `string \| null` | Para billing recorrente (Stripe) |
| `tebexSubscriptionRef` | `string \| null` | Para billing recorrente (Tebex) |
| `canaryToken` | `string` | Watermark unico para deteccao de leak |
| `artifactHash` | `string \| null` | SHA-256 do artefato watermarked |
| `lastValidatedAt` | `Timestamp \| null` | Ultima validacao bem-sucedida |
| `validationCount` | `number` | Total de validacoes |
| `metadata` | `map` | Dados extras extensiveis |

#### licenses/{licenseId}/activations/{activationId}

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `cfxLicense` | `string` | Chave CFX do servidor |
| `serverIp` | `string` | IP:porta do servidor |
| `hostname` | `string` | Nome do servidor FiveM |
| `maxClients` | `string` | Slots do servidor |
| `isActive` | `boolean` | Se esta ativa |
| `activatedAt` | `Timestamp` | Quando ativou |
| `deactivatedAt` | `Timestamp \| null` | Quando desativou |
| `lastSeenAt` | `Timestamp` | Ultima validacao deste server |
| `lastSeenIp` | `string` | IP real na ultima validacao |
| `lastClientVersion` | `string` | Versao do script no server |
| `validationCount` | `number` | Validacoes nesta ativacao |
| `fingerprint` | `map` | Dados extras do servidor |

---

### licenseEvents/{eventId}

> Audit log de todas as acoes em licencas. **Append-only** -- nunca deletar ou editar.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `licenseId` | `string` | ID da licenca |
| `eventType` | `string` | Tipo do evento (ver tabela abaixo) |
| `actorUid` | `string \| null` | Quem causou (null = sistema) |
| `actorType` | `string` | `'user' \| 'admin' \| 'system' \| 'bot'` |
| `timestamp` | `Timestamp` | Quando aconteceu |
| `ipAddress` | `string \| null` | IP do request |
| `details` | `map` | Dados especificos do evento |

#### Tipos de Evento

| eventType | Descricao |
|-----------|-----------|
| `license_created` | Licenca gerada apos compra |
| `license_activated` | Ativada em um servidor |
| `license_deactivated` | Ativacao removida |
| `license_validated` | Validacao bem-sucedida |
| `license_validation_failed` | Validacao falhou |
| `license_expired` | Status mudou para expired |
| `license_renewed` | Subscription renovada |
| `license_suspended` | Admin suspendeu |
| `license_unsuspended` | Admin reativou |
| `license_revoked` | Revogada permanentemente |
| `license_transferred` | Transferida para outro usuario |
| `license_grace_entered` | Entrou em grace period |
| `license_grace_expired` | Grace period expirou |
| `download_requested` | Cliente baixou uma versao |
| `canary_detected` | Leak detectado via watermark |

---

### tickets/{ticketId}

> Tickets de suporte.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `userId` | `string` | UID do cliente |
| `discordChannelId` | `string \| null` | Canal Discord do ticket |
| `subject` | `string` | Assunto |
| `status` | `string` | `'open' \| 'in_progress' \| 'resolved' \| 'closed'` |
| `priority` | `string` | `'low' \| 'medium' \| 'high'` |
| `relatedScriptId` | `string \| null` | Script relacionado |
| `relatedLicenseId` | `string \| null` | Licenca relacionada |
| `createdAt` | `Timestamp` | Criacao |
| `updatedAt` | `Timestamp` | Ultima atividade |
| `resolvedAt` | `Timestamp \| null` | Quando resolvido |

#### tickets/{ticketId}/messages/{messageId}

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `authorId` | `string` | UID do autor |
| `authorRole` | `string` | `'customer' \| 'admin'` |
| `content` | `string` | Texto da mensagem |
| `createdAt` | `Timestamp` | Quando enviou |

---

### coupons/{couponCode}

> Cupons de desconto.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `code` | `string` | Codigo do cupom (ex: "LAUNCH20") |
| `type` | `string` | `'percentage' \| 'fixed'` |
| `value` | `number` | 20 (%) ou 500 (centavos) |
| `maxUses` | `number \| null` | Max usos (null = ilimitado) |
| `usedCount` | `number` | Vezes usado |
| `applicableProducts` | `string[]` | IDs dos scripts (vazio = todos) |
| `minOrderValue` | `number \| null` | Valor minimo do pedido (centavos) |
| `expiresAt` | `Timestamp \| null` | Expiracao |
| `active` | `boolean` | Se esta ativo |
| `createdAt` | `Timestamp` | Criacao |
| `createdBy` | `string` | UID do admin que criou |

---

### validationCache/{cacheKey}

> Cache de resultados de validacao. `cacheKey` = hash(licenseKeyHash + cfxLicense + serverIp).

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `valid` | `boolean` | Resultado da validacao |
| `licenseId` | `string` | ID da licenca |
| `scriptId` | `string` | ID do script |
| `status` | `string` | Status retornado |
| `expiresAt` | `Timestamp` | TTL: auto-delete apos este horario |
| `checkedAt` | `Timestamp` | Quando foi validado |

> **Nota:** Esta collection usa **Firestore TTL policy** no campo `expiresAt` para limpeza automatica (default: 6 horas apos checkedAt).

---

### tebexMappings/{tebexPackageId}

> Reverse lookup: Tebex package ID -> nosso script. Usado no webhook handler.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `scriptId` | `string` | ID do nosso script (products/{scriptId}) |
| `licenseType` | `string` | Tipo de licenca a gerar |
| `maxActivations` | `number` | Max servers para a licenca gerada |
| `syncedAt` | `Timestamp` | Quando foi mapeado |

---

### rateLimits/{compositeKey}

> Controle de rate limiting. `compositeKey` = `"ip_{ip}"` ou `"lic_{licenseId}"`.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `count` | `number` | Requests na janela atual |
| `windowStart` | `Timestamp` | Inicio da janela |
| `blockedUntil` | `Timestamp \| null` | Se bloqueado, ate quando |

---

### analytics/{dateString}

> Metricas diarias agregadas. `dateString` = `"2026-04-05"`.

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `revenue` | `number` | Receita do dia (centavos) |
| `orderCount` | `number` | Pedidos do dia |
| `newUsers` | `number` | Novos usuarios |
| `validationCount` | `number` | Validacoes de licenca |
| `topScripts` | `array` | Scripts mais vendidos |
| `topScripts[].scriptId` | `string` | ID |
| `topScripts[].sales` | `number` | Vendas |
| `topScripts[].revenue` | `number` | Receita (centavos) |

---

## Indexes Compostos

Indexes necessarios alem dos automaticos do Firestore:

```
// 1. Licencas do usuario por status
Collection: licenses
Fields: ownerUid ASC, status ASC, createdAt DESC

// 2. Licencas expirando (job de expiracao)
Collection: licenses
Fields: status ASC, expiresAt ASC

// 3. Audit log por licenca
Collection: licenseEvents
Fields: licenseId ASC, timestamp DESC

// 4. Audit log por ator
Collection: licenseEvents
Fields: actorUid ASC, timestamp DESC

// 5. Produtos publicados por categoria
Collection: products
Fields: status ASC, category ASC, createdAt DESC

// 6. Produtos publicados por framework
Collection: products
Fields: status ASC, frameworks ARRAY_CONTAINS, createdAt DESC

// 7. Pedidos do usuario
Collection: orders
Fields: userId ASC, createdAt DESC

// 8. Pedidos por status
Collection: orders
Fields: status ASC, createdAt DESC

// 9. Ativacoes ativas (collection group query)
Collection group: activations
Fields: isActive ASC, activatedAt DESC

// 10. Tickets abertos
Collection: tickets
Fields: status ASC, priority DESC, createdAt ASC
```

Salvar em `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "licenses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "ownerUid", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "licenses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "expiresAt", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "licenseEvents",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "licenseId", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "products",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "category", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "orders",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "activations",
      "queryScope": "COLLECTION_GROUP",
      "fields": [
        { "fieldPath": "isActive", "order": "ASCENDING" },
        { "fieldPath": "activatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "tickets",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "priority", "order": "DESCENDING" },
        { "fieldPath": "createdAt", "order": "ASCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

---

## TTL Policies

| Collection | Campo TTL | Duracao | Finalidade |
|-----------|-----------|---------|------------|
| `validationCache` | `expiresAt` | 6 horas | Limpar cache de validacao automaticamente |
| `rateLimits` | `blockedUntil` | 1 hora | Limpar rate limits expirados |

---

## Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // --- Helpers ---
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(uid) {
      return isAuthenticated() && request.auth.uid == uid;
    }

    function isAdmin() {
      return isAuthenticated()
        && request.auth.token.role in ['admin', 'superadmin'];
    }

    // --- Users ---
    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if false; // Apenas Cloud Functions
    }

    // --- Discord Links ---
    match /discordLinks/{discordId} {
      allow read, write: if false; // Apenas Cloud Functions e bot
    }

    // --- Products (catalogo publico) ---
    match /products/{scriptId} {
      allow read: if resource.data.status == 'published' || isAdmin();
      allow write: if false; // Apenas admin via Cloud Functions

      match /versions/{versionTag} {
        allow read: if true;
        allow write: if false;
      }

      match /reviews/{reviewId} {
        allow read: if true;
        allow create: if isAuthenticated()
          && request.resource.data.userId == request.auth.uid;
        allow update: if isOwner(resource.data.userId);
        allow delete: if isAdmin();
      }
    }

    // --- Orders ---
    match /orders/{orderId} {
      allow read: if isOwner(resource.data.userId) || isAdmin();
      allow write: if false; // Apenas Cloud Functions (webhooks)
    }

    // --- Licenses ---
    match /licenses/{licenseId} {
      allow read: if isOwner(resource.data.ownerUid) || isAdmin();
      allow write: if false; // Apenas Cloud Functions

      match /activations/{activationId} {
        allow read: if isAuthenticated()
          && get(/databases/$(database)/documents/licenses/$(licenseId))
             .data.ownerUid == request.auth.uid
          || isAdmin();
        allow write: if false;
      }
    }

    // --- Audit Log ---
    match /licenseEvents/{eventId} {
      allow read: if isAdmin();
      allow write: if false; // Apenas Cloud Functions
    }

    // --- Tickets ---
    match /tickets/{ticketId} {
      allow read: if isOwner(resource.data.userId) || isAdmin();
      allow write: if false; // Apenas Cloud Functions

      match /messages/{messageId} {
        allow read: if isAuthenticated()
          && get(/databases/$(database)/documents/tickets/$(ticketId))
             .data.userId == request.auth.uid
          || isAdmin();
        allow create: if isAuthenticated()
          && request.resource.data.authorId == request.auth.uid;
        allow update, delete: if false;
      }
    }

    // --- Coupons ---
    match /coupons/{couponCode} {
      allow read: if isAuthenticated(); // Validacao client-side do cupom
      allow write: if false; // Apenas admin via Cloud Functions
    }

    // --- Validation Cache ---
    match /validationCache/{cacheKey} {
      allow read, write: if false; // Apenas Cloud Functions
    }

    // --- Rate Limits ---
    match /rateLimits/{key} {
      allow read, write: if false; // Apenas Cloud Functions
    }

    // --- Analytics ---
    match /analytics/{dateString} {
      allow read: if isAdmin();
      allow write: if false; // Apenas Cloud Functions (triggers)
    }

    // --- Catch-all: deny ---
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Convencoes

- **Campos em camelCase** -- consistente com JavaScript/TypeScript.
- **Timestamps** -- sempre `Timestamp` do Firestore, nunca strings de data.
- **IDs** -- `uid` para Firebase Auth, auto-generated para o resto. Excecao: `coupons/{couponCode}` usa o codigo como doc ID.
- **Denormalizacao** -- contadores (downloadCount, purchaseCount, currentActivationCount) sao mantidos via Cloud Function triggers para evitar reads extras.
- **Chaves de licenca** -- armazenadas como **HMAC-SHA256 hash**. Plaintext nunca salvo no banco. `keyPrefix` (8 chars) para exibicao parcial no admin.
- **Append-only** -- `licenseEvents` nunca e editado ou deletado. E o audit trail oficial.
- **Soft delete** -- documentos nunca sao deletados fisicamente. Status `'archived'` para produtos, `'revoked'` para licencas.

---

## Docs Relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) -- Visao geral do sistema
- [API.md](./API.md) -- Endpoints que leem/escrevem estas collections
- [LICENSING.md](./LICENSING.md) -- Logica de negocio sobre licencas
- [TEBEX.md](./TEBEX.md) -- Campos e collection Tebex
- [AUTHENTICATION.md](./AUTHENTICATION.md) -- Custom claims e roles
