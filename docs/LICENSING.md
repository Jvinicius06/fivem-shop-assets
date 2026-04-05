# Sistema de Licenciamento

> Tipos de licenca, validacao, anti-pirataria e protecao de scripts.

---

## Sumario

- [Tipos de Licenca](#tipos-de-licenca)
- [Ciclo de Vida](#ciclo-de-vida)
- [Formato da Chave](#formato-da-chave)
- [Fluxo de Validacao](#fluxo-de-validacao)
- [Cache Client-Side](#cache-client-side)
- [Grace Periods](#grace-periods)
- [Anti-Pirataria](#anti-pirataria)
- [Transferencia de Licenca](#transferencia-de-licenca)
- [FiveM Loader SDK](#fivem-loader-sdk)

---

## Tipos de Licenca

| Tipo | Vinculado a | Duracao | Max Servers | Uso |
|------|------------|---------|-------------|-----|
| `per_server` | CFX key + IP | Permanente | 1 | Licenca simples, 1 servidor |
| `per_account` | Conta do usuario | Permanente | N (config) | Licenca flexivel, N servidores |
| `subscription_monthly` | Conta do usuario | 30 dias (recorrente) | N | Subscription mensal |
| `subscription_yearly` | Conta do usuario | 365 dias (recorrente) | N | Subscription anual |
| `lifetime` | Conta do usuario | Infinita | N | Acesso vitalicio |
| `trial` | Conta + CFX key | X dias (nao renovavel) | 1 | Teste gratuito |

---

## Ciclo de Vida

### State Machine

```
                     compra/grant
                          |
                          v
    +----------+    +-----------+    +------------+
    |  CREATED | -> |  ACTIVE   | -> |  EXPIRED   |
    +----------+    +-----------+    +------------+
                      |     ^              |
                      |     |              | renovacao
                      |     +--------------+
                      |
                      |  suspensao (admin/fraude)
                      v
                  +-----------+    +-----------+
                  | SUSPENDED | -> |  REVOKED  |
                  +-----------+    +-----------+
                                        ^
                                        |
                                  chargeback/leak
```

| Status | Descricao | Reversivel? |
|--------|-----------|-------------|
| `active` | Licenca funcionando normalmente | - |
| `expired` | Subscription/trial expirou | Sim (renovacao) |
| `suspended` | Suspensa por admin ou problema de pagamento | Sim (admin pode reativar) |
| `revoked` | Revogada permanentemente (pirataria, chargeback) | Nao (apenas superadmin) |

---

## Formato da Chave

```
LIC-{PREFIX}-{RANDOM_HEX_16}
```

- **PREFIX:** 4 chars derivados do slug do script (ex: `ADVG` para "advanced-garage")
- **RANDOM_HEX_16:** 16 caracteres hexadecimais = 64 bits de entropia

Exemplos:
```
LIC-ADVG-a1b2c3d4e5f6g7h8
LIC-MDTP-9f8e7d6c5b4a3210
LIC-HUDS-1234567890abcdef
```

### Armazenamento

```
Firestore:
  licenses/{licenseId}
    key: HMAC-SHA256(plaintext_key, LICENSE_HMAC_SECRET)  // hash, nunca plaintext
    keyPrefix: "LIC-ADVG"                                 // para exibicao parcial
```

O plaintext da chave e:
1. Mostrado ao cliente **uma unica vez** no momento da compra
2. Enviado por DM no Discord
3. Visivel no dashboard do cliente (acessivel via auth)
4. **Nunca** armazenado em plaintext no banco de dados

### Geracao

```typescript
import crypto from 'crypto';

function generateLicenseKey(scriptSlug: string): string {
  const prefix = scriptSlug.substring(0, 4).toUpperCase();
  const random = crypto.randomBytes(8).toString('hex'); // 16 hex chars
  return `LIC-${prefix}-${random}`;
}

function hashLicenseKey(key: string): string {
  return crypto
    .createHmac('sha256', LICENSE_HMAC_SECRET)
    .update(key)
    .digest('hex');
}
```

---

## Fluxo de Validacao

### Diagrama

```
FiveM Server (Lua)                    Cloud Function: validateLicense           Firestore
       |                                         |                                |
       |-- POST /api/v1/validate --------------->|                                |
       |   {licenseKey, cfxLicense,              |                                |
       |    serverIp, resourceName,              |                                |
       |    clientVersion, nonce}                |                                |
       |                                         |                                |
       |                              [1] Rate limit check (IP + key)             |
       |                                  |-- FAIL --> 429 Too Many Requests      |
       |                                         |                                |
       |                              [2] Parse + validar input (Zod)             |
       |                                  |-- FAIL --> 400 Bad Request            |
       |                                         |                                |
       |                              [3] Hash license key                        |
       |                                  HMAC-SHA256(key, secret)                |
       |                                         |                                |
       |                              [4] Buscar em validationCache               |
       |                                  |-- HIT + valido --> pular para [11]    |
       |                                  |-- MISS --> continuar                  |
       |                                         |                                |
       |                              [5] Query: licenses where key == hash ----->|
       |                                         |<-- license doc ----------------|
       |                                  |-- NOT FOUND --> {valid: false}        |
       |                                         |                                |
       |                              [6] Verificar license.status                |
       |                                  |-- 'revoked'   --> {valid: false}      |
       |                                  |-- 'suspended' --> {valid: false,      |
       |                                  |                    suspended: true}    |
       |                                         |                                |
       |                              [7] Verificar license.scriptId              |
       |                                  corresponde ao resourceName?            |
       |                                  |-- MISMATCH --> {valid: false}         |
       |                                         |                                |
       |                              [8] Verificar expiracao                     |
       |                                  |-- expirado + dentro do grace -->      |
       |                                  |   {valid: true, grace: true}          |
       |                                  |-- expirado + fora do grace -->        |
       |                                  |   {valid: false, expired: true}       |
       |                                         |                                |
       |                              [9] Verificar ativacao (binding)            |
       |                                  Buscar activations where                |
       |                                  cfxLicense == req.cfxLicense            |
       |                                  AND serverIp == req.serverIp            |
       |                                  |-- MATCH + isActive --> OK             |
       |                                  |-- NO MATCH + slots livres -->         |
       |                                  |   criar nova ativacao (auto-bind)     |
       |                                  |-- NO MATCH + sem slots -->            |
       |                                  |   {valid: false, maxReached: true}    |
       |                                         |                                |
       |                             [10] Atualizar dados                         |
       |                                  - activation.lastSeenAt                 |
       |                                  - activation.lastClientVersion          |
       |                                  - license.lastValidatedAt              |
       |                                  - license.validationCount++             |
       |                                  - Write licenseEvent (audit)            |
       |                                         |                                |
       |                             [11] Atualizar validationCache               |
       |                                         |                                |
       |                             [12] Assinar response                        |
       |                                  HMAC-SHA256(body, per-script secret)    |
       |                                         |                                |
       |<-- {valid, expiresAt, latestVersion, -- |                                |
       |     remoteConfig, signature, nonce}     |                                |
```

### Request

```json
{
  "licenseKey": "LIC-ADVG-a1b2c3d4e5f6g7h8",
  "cfxLicense": "cfxk_xxxxxxxxxxxxxxxxxxxx_xxxxxx",
  "serverIp": "185.220.10.45:30120",
  "resourceName": "advanced-garage",
  "clientVersion": "2.1.0",
  "nonce": "random_string_per_request"
}
```

### Response (sucesso)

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
  "signature": "hmac_sha256_da_response",
  "nonceEcho": "random_string_per_request"
}
```

### Response (erro)

```json
{
  "valid": false,
  "status": "invalid",
  "message": "License not bound to this server",
  "errorCode": "BINDING_MISMATCH"
}
```

### Error Codes

| Code | Descricao |
|------|-----------|
| `INVALID_KEY` | Chave nao encontrada |
| `LICENSE_REVOKED` | Licenca revogada |
| `LICENSE_SUSPENDED` | Licenca suspensa |
| `LICENSE_EXPIRED` | Expirada (fora do grace) |
| `SCRIPT_MISMATCH` | Key nao pertence a este script |
| `BINDING_MISMATCH` | Server nao autorizado |
| `MAX_ACTIVATIONS` | Limite de servidores atingido |
| `RATE_LIMITED` | Muitas requests |

---

## Cache Client-Side

O FiveM Loader armazena o ultimo resultado valido em um arquivo local encriptado para nao bloquear o server start em caso de falha na API.

### Estrategia

```
SERVER START
    |
    v
[1] Ler .license_cache (AES-encrypted)
    |
    v
[2] Tentar HTTP POST para /validate
    |-- SUCESSO --> Atualizar cache, usar response
    |-- TIMEOUT/ERRO (rede fora)
    |       |
    |       v
    |   [3] Cache existe E cache_age < 72 horas?
    |       |-- SIM --> Usar cache, logar warning no console
    |       |-- NAO --> BLOQUEAR resource, printar erro
    |
    v
[4] Se valid == true ou grace == true --> resource carrega
    Se expired ou invalid --> StopResource()
```

### Arquivo de Cache

Encriptado com AES-256 usando chave derivada de `licenseKey + cfxLicense`:

```json
{
  "validatedAt": "2026-04-05T10:30:00Z",
  "status": "active",
  "expiresAt": "2027-04-05T00:00:00Z",
  "remoteConfig": { "maxVehicles": 50 },
  "signature": "hmac_value",
  "responseHash": "sha256_da_response_completa"
}
```

---

## Grace Periods

| Cenario | Grace | Comportamento |
|---------|-------|---------------|
| Subscription expirada, API acessivel | 3 dias | `status: grace`, script roda com warning no console |
| Subscription expirada, API inacessivel, cache valido | 72h do ultimo validate | Script roda do cache |
| Subscription expirada, API inacessivel, cache velho | 0 | Script para |
| Trial expirado | 0 (sem grace) | Script para imediatamente |
| Pagamento falhou (webhook Stripe) | 7 dias | Status muda para grace no Firestore |

---

## Anti-Pirataria

### Camadas de Protecao

```
CODIGO FONTE (Lua)
    |
    v
[Camada 1] Minificacao + remocao de comentarios
    |       Reduz legibilidade
    v
[Camada 2] Encriptacao de strings
    |       Todas as strings literais encriptadas com chave
    |       derivada da license key. Descriptografadas em runtime.
    v
[Camada 3] Control flow flattening
    |       Codigo sequencial vira switch-dispatch loop.
    |       Dificulta analise estatica.
    v
[Camada 4] Integrity self-check
    |       SHA-256 do proprio source. Se alterado, falha silenciosamente.
    v
SCRIPT DISTRIBUIDO
```

### Logica Critica no Servidor (Cloud Functions)

Valores de configuracao criticos vem do `remoteConfig` na response da validacao. Sem licenca valida, o script nao tem esses valores e nao funciona corretamente.

```
+------------------+                  +------------------------+
| FiveM Resource   |  -- POST ------> | Cloud Function         |
| (script local)   |                  | /api/v1/validate       |
|                  |  <-- response -- |                        |
| - UI/NUI         |                  | remoteConfig:          |
| - Event handlers |                  | - precos de veiculos   |
| - Rendering      |                  | - multiplicadores      |
+------------------+                  | - coordenadas spawn    |
                                      +------------------------+
```

### Validacao Distribuida

Em vez de uma unica funcao `CheckLicense()` facilmente removivel, verificacoes sao espalhadas pelo codigo:

```lua
-- NÃO: uma funcao centralizada
function CheckLicense()
  -- facilmente encontrada e removida
end

-- SIM: verificacoes distribuidas
-- No handler de spawn de veiculo: verifica fragmento A da signature
-- No handler de inventario: verifica fragmento B
-- No handler de pagamento: verifica fragmento C
-- Cada fragmento necessario para comportamento correto
```

### Falha Atrasada (Delayed Failure)

Em vez de crashar imediatamente com licenca invalida, o script degrada gradualmente apos 10-30 minutos. Isso dificulta a identificacao de que o problema e a licenca.

### Canary Tokens (Watermarks)

Cada copia distribuida contem um watermark unico:

```
BUILD PIPELINE
    |
    v
[1] Pegar template obfuscado
[2] Injetar canary: substituir CANARY_SLOT com
    base64(AES(license_key + user_id + timestamp, build_secret))
[3] Gerar artefato unico por licenca
[4] Salvar hash no Firestore: licenses/{id}.artifactHash
```

Se um script vazado aparece online:
1. Extrair canary token do arquivo
2. Descriptografar para identificar a licenca fonte
3. Revogar automaticamente a licenca
4. Flaggar a conta

### CFX Asset Escrow (Maximo)

Para protecao maxima, usar o sistema de escrow do Cfx.re (Keymaster):
- Arquivos criticos sao criptografados pelo Keymaster
- Nem o dono do servidor consegue ler o codigo fonte
- E a protecao mais forte disponivel no ecossistema FiveM
- Combinar com nosso sistema de licenciamento para dupla protecao

---

## Transferencia de Licenca

### Regras

- Maximo de **2 transferencias** por licenca (configuravel por produto)
- Todas as ativacoes sao **desativadas** na transferencia
- **Audit log** registra a transferencia com ambos usuarios
- Ambos usuarios sao **notificados** via Discord DM

### Fluxo (via Discord Bot)

```
/transfer STORE-XXXX-XXXX @novo_dono
    |
    v
[1] Verificar que o caller e o dono da licenca
[2] Verificar que @novo_dono tem conta linkada na loja
[3] Verificar license.transferCount < maxTransfers
[4] Desativar todas as activations atuais
[5] Atualizar license.ownerUid para o novo dono
[6] Incrementar license.transferCount
[7] Revogar acesso git do antigo dono
[8] Conceder acesso git ao novo dono
[9] Escrever licenseEvent (audit)
[10] DM para ambos usuarios confirmando
```

---

## FiveM Loader SDK

### Estrutura

```
fivem-loader/
├── fxmanifest.lua
├── config.lua
└── server/
    └── license.lua
```

### config.lua

```lua
Config = {}
Config.ApiUrl = 'https://southamerica-east1-loja-fivem.cloudfunctions.net/validateLicense'
Config.LicenseKey = GetConvar('lojafivem_license_key', '')
Config.CacheTTL = 72 -- horas
Config.RetryInterval = 300 -- segundos (5 min)
Config.Debug = false
```

### license.lua (simplificado)

```lua
local function get_server_info()
  return {
    cfxLicense = GetConvar('sv_licenseKey', ''),
    serverIp = GetConvar('sv_listingIpOverride', GetConvar('sv_endpoint', '')),
    resourceName = GetCurrentResourceName(),
    clientVersion = GetResourceMetadata(GetCurrentResourceName(), 'version', 0) or '0.0.0',
    nonce = tostring(math.random(100000, 999999)) .. tostring(os.time()),
  }
end

local function validate(callback)
  local info = get_server_info()
  local payload = json.encode({
    licenseKey = Config.LicenseKey,
    cfxLicense = info.cfxLicense,
    serverIp = info.serverIp,
    resourceName = info.resourceName,
    clientVersion = info.clientVersion,
    nonce = info.nonce,
  })

  PerformHttpRequest(Config.ApiUrl, function(statusCode, responseText, headers)
    if statusCode == 200 then
      local data = json.decode(responseText)
      if data.valid then
        save_cache(data)
        callback(true, data)
      else
        callback(false, data)
      end
    else
      -- Tentar cache
      local cached = load_cache()
      if cached then
        callback(true, cached)
      else
        callback(false, { message = 'API unreachable and no cache' })
      end
    end
  end, 'POST', payload, { ['Content-Type'] = 'application/json' })
end

-- Executar na inicializacao do resource
CreateThread(function()
  validate(function(valid, data)
    if valid then
      print('[LojaFiveM] License validated successfully')
      if data.latestVersion and data.latestVersion ~= info.clientVersion then
        print('[LojaFiveM] Update available: ' .. data.latestVersion)
      end
    else
      print('[LojaFiveM] License validation failed: ' .. (data.message or 'Unknown error'))
      StopResource(GetCurrentResourceName())
    end
  end)
end)
```

---

## Rate Limits

| Acao | Limite | Janela | Chave |
|------|--------|--------|-------|
| `/validate` | 60 req | 1 min | IP |
| `/validate` | 200 req | 1 dia | license key |
| Failed validations | 5 falhas | 15 min | IP (block 1h) |

---

## Docs Relacionados

- [API.md](./API.md) -- Endpoint `/validate` completo
- [DATABASE.md](./DATABASE.md) -- Schema de licenses, activations, licenseEvents
- [AUTHENTICATION.md](./AUTHENTICATION.md) -- Diferenca entre auth de web e validacao
- [GIT_SYNC.md](./GIT_SYNC.md) -- Revogacao de acesso git
- [DISCORD.md](./DISCORD.md) -- Commands de licenca no bot
