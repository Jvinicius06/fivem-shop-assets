# Code Style & Convencoes

> Guia de estilo e convencoes para todo o projeto Loja FiveM.

---

## Sumario

- [Linguagens e Runtime](#linguagens-e-runtime)
- [Formatacao e Linting](#formatacao-e-linting)
- [Convencoes de Nomenclatura](#convencoes-de-nomenclatura)
- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [TypeScript](#typescript)
- [React / Vite](#react--vite)
- [i18n](#i18n)
- [Firebase Cloud Functions](#firebase-cloud-functions)
- [Lua (FiveM)](#lua-fivem)
- [Git](#git)
- [Testes](#testes)

---

## Linguagens e Runtime

| Contexto | Linguagem | Runtime |
|----------|-----------|---------|
| Frontend (web) | TypeScript 5.x | Node.js 22 LTS |
| Cloud Functions | TypeScript 5.x | Node.js 22 LTS |
| Discord Bot | TypeScript 5.x | Node.js 22 LTS |
| Shared types | TypeScript 5.x | - |
| FiveM Loader | Lua 5.4 | FiveM runtime (CitizenFX) |
| Scripts de build | TypeScript / Bash | Node.js 22 |

---

## Formatacao e Linting

### Ferramentas

| Ferramenta | Configuracao |
|------------|-------------|
| **ESLint** | `@typescript-eslint/recommended` + `prettier` |
| **Prettier** | Ver configuracao abaixo |
| **Husky** | Pre-commit hooks |
| **lint-staged** | Roda lint apenas em arquivos staged |

### Prettier Config (`.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "tabWidth": 2,
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### ESLint Config (`.eslintrc.json`)

```json
{
  "root": true,
  "extends": [
    "eslint:recommended",
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "project": "./tsconfig.json"
  },
  "rules": {
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "off",
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  }
}
```

---

## Convencoes de Nomenclatura

| Contexto | Convencao | Exemplo |
|----------|-----------|---------|
| Arquivos TS/JS | `kebab-case.ts` | `license-service.ts` |
| Componentes React | `PascalCase.tsx` | `ScriptCard.tsx` |
| Funcoes / variaveis | `camelCase` | `validateLicense()` |
| Types / Interfaces | `PascalCase` | `LicenseStatus` |
| Constantes | `UPPER_SNAKE_CASE` | `MAX_ACTIVATIONS` |
| Env vars / Secrets | `UPPER_SNAKE_CASE` | `STRIPE_SECRET_KEY` |
| Collections Firestore | `camelCase` | `licenseEvents` |
| Rotas API | `kebab-case` | `/api/v1/git-access` |
| Branches Git | `tipo/descricao` | `feat/license-validation` |
| Arquivos Lua | `snake_case.lua` | `license_check.lua` |
| Variaveis Lua | `snake_case` | `license_key` |
| Funcoes Lua | `PascalCase` ou `camelCase` | `ValidateLicense()` |

---

## Estrutura de Arquivos

### Organizacao por Feature

```
src/
├── api/           # Handlers de endpoint (camada fina)
├── services/      # Logica de negocio (camada grossa)
├── middleware/     # Cross-cutting concerns
├── triggers/      # Firestore/Auth triggers
├── utils/         # Funcoes utilitarias puras
└── types/         # TypeScript types/interfaces
```

### Regras

- **services/** contem toda logica de negocio. Handlers em **api/** sao finos: parse input (Zod), chama service, retorna response.
- **Sem barrel exports por pasta** -- apenas barrel export no nivel do package (`packages/shared/src/index.ts`).
- **Testes co-localizados** -- `license-service.test.ts` ao lado de `license-service.ts`.
- **Sem pastas vazias** -- nao criar estrutura antes de precisar.

---

## TypeScript

### tsconfig.base.json (raiz)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

### Regras TypeScript

- **Sem `any`** -- usar `unknown` e narrowing com type guards.
- **Zod para validacao** -- todos os inputs de API devem ter um schema Zod. O tipo TypeScript e inferido do schema (`z.infer<typeof schema>`).
- **Retornos explicitados** em services e handlers publicos (nao obrigatorio em funcoes internas simples).
- **Enums como const objects** -- preferir `as const` satisfies ao inves de `enum`:

```typescript
// Preferido
const LICENSE_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  REVOKED: 'revoked',
  EXPIRED: 'expired',
} as const;

type LicenseStatus = (typeof LICENSE_STATUS)[keyof typeof LICENSE_STATUS];

// Evitar
enum LicenseStatusEnum {
  ACTIVE = 'active',
  // ...
}
```

- **Error handling** com classe `AppError`:

```typescript
class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// Uso
throw new AppError('LICENSE_NOT_FOUND', 'Licenca nao encontrada', 404);
```

---

## React / Vite

### Convencoes de Componentes

- **SPA puramente client-side** -- sem server components, sem SSR.
- **shadcn/ui** como biblioteca de componentes base -- nao instalar outra lib de UI.
- **Zustand** para state management global (carrinho, auth state).
- **React Router v7** para roteamento -- rotas definidas em `src/routes.tsx`.
- **Sem prop drilling** alem de 2 niveis -- usar context ou Zustand.
- **react-helmet-async** para meta tags dinamicas (SEO basico em SPA).

### Estrutura de Componentes

```tsx
// Ordem dentro de um componente:
// 1. Imports
// 2. Types (se locais)
// 3. Component
// 4. Export (named, nao default)

import { useTranslation } from 'react-i18next';

interface ScriptCardProps {
  script: Script;
  onPurchase: (id: string) => void;
}

export function ScriptCard({ script, onPurchase }: ScriptCardProps) {
  const { t } = useTranslation('store');

  return (
    <div>
      <h3>{script.name}</h3>
      <p>{t('price', { value: script.price })}</p>
      <button onClick={() => onPurchase(script.id)}>
        {t('buyButton')}
      </button>
    </div>
  );
}
```

### Estilos

- **Tailwind CSS** exclusivamente -- sem CSS modules, styled-components, ou CSS-in-JS.
- **`cn()` helper** (clsx + tailwind-merge) para classes condicionais.
- **Sem cores hardcoded** -- usar design tokens do Tailwind config.

---

## i18n

### Biblioteca: react-i18next

- **Todas** as strings visiveis ao usuario devem usar `useTranslation()` hook.
- **Nunca** hardcode strings no JSX. Inclusive labels de botoes, placeholders, mensagens de erro.
- **Namespacing por feature** -- cada namespace e um arquivo JSON separado, carregado por lazy loading:

```
public/locales/
├── pt-BR/
│   ├── store.json
│   ├── dashboard.json
│   ├── admin.json
│   └── common.json
└── en/
    ├── store.json
    ├── dashboard.json
    ├── admin.json
    └── common.json
```

```json
{
  "store": {
    "title": "Loja de Scripts",
    "search": "Buscar scripts...",
    "filters": {
      "category": "Categoria",
      "framework": "Framework"
    },
    "scriptCard": {
      "price": "R$ {value}",
      "buyButton": "Comprar",
      "freeTag": "Gratis"
    }
  },
  "dashboard": {
    "title": "Meu Painel",
    "licenses": {
      "title": "Minhas Licencas",
      "active": "{count, plural, one {# licenca ativa} other {# licencas ativas}}"
    }
  },
  "admin": {
    "title": "Administracao"
  },
  "common": {
    "loading": "Carregando...",
    "error": "Ocorreu um erro",
    "save": "Salvar",
    "cancel": "Cancelar",
    "delete": "Excluir",
    "confirm": "Confirmar"
  }
}
```

### Regras i18n

- **Pluralizacao via ICU** -- `{count, plural, one {# item} other {# items}}` (requer `i18next-icu` plugin).
- **Parametros tipados** -- nunca concatenar strings. Usar `{{name}}` no template (i18next usa `{{` `}}`).
- **Locale no URL** -- `/:locale/scripts/...` via React Router param.
- **Deteccao automatica** -- `i18next-browser-languagedetector` detecta idioma do browser.
- **Fallback** -- se chave nao existir no locale atual, usar `en` como fallback.
- **Lazy loading** -- namespaces carregados sob demanda via `i18next-http-backend`.

---

## Firebase Cloud Functions

### Convencoes

- **Cloud Functions v2** (2nd gen) -- usar `onRequest`, `onCall`, `onDocumentCreated`, etc.
- **Express router** dentro de uma unica `api` function -- evita multiplicacao de cold starts.
- **Excecao:** `validateLicense` e uma funcao separada (latencia critica, scaling independente).
- **Environment config** via `defineString()` / `defineSecret()` -- nunca `process.env` diretamente.
- **Logging** via `logger` do Firebase Functions (JSON estruturado).

```typescript
import { logger } from 'firebase-functions/v2';
import { defineString, defineSecret } from 'firebase-functions/params';

const stripeKey = defineSecret('STRIPE_SECRET_KEY');

export const api = onRequest(
  { secrets: [stripeKey], region: 'southamerica-east1' },
  app, // Express app
);
```

### Tratamento de Erros

- Handlers fazem try/catch e retornam erro padronizado.
- Services lancam `AppError` com codigo e status HTTP.
- Middleware de erro global no Express converte `AppError` em JSON response.

---

## Lua (FiveM)

### Convencoes do FiveM Loader

- **Indentacao:** 2 espacos (consistente com o resto do projeto).
- **Strings:** aspas simples (`'string'`).
- **Variaveis locais** sempre que possivel -- `local` antes de tudo.
- **Sem globals** exportados alem do necessario pelo `fxmanifest.lua`.
- **Logging** via `print()` com prefixo `[LojaFiveM]`.

```lua
-- Bom
local function validate_license(key, callback)
  local url = Config.ApiUrl .. '/validate'
  -- ...
end

-- Ruim
function ValidateLicense(key)  -- global desnecessario
  url = Config.ApiUrl .. '/validate'  -- global acidental
end
```

### Estrutura do fxmanifest.lua

```lua
fx_version 'cerulean'
game 'gta5'

name 'loja-fivem-loader'
description 'License validation loader for Loja FiveM scripts'
version '1.0.0'

server_scripts {
  'config.lua',
  'server/license.lua',
}
```

---

## Git

### Conventional Commits

Formato: `tipo(escopo): descricao`

| Tipo | Uso |
|------|-----|
| `feat` | Nova funcionalidade |
| `fix` | Correcao de bug |
| `docs` | Apenas documentacao |
| `style` | Formatacao (sem mudanca de logica) |
| `refactor` | Refatoracao (sem nova feature ou fix) |
| `test` | Adicionar/corrigir testes |
| `chore` | Tarefas de build, CI, deps |
| `perf` | Melhoria de performance |

Exemplos:
```
feat(licensing): add license validation endpoint
fix(discord): handle expired token in OAuth callback
docs(api): document rate limiting rules
chore(deps): upgrade next to 15.2.0
```

### Branches

| Tipo | Formato | Exemplo |
|------|---------|---------|
| Feature | `feat/descricao` | `feat/license-validation` |
| Bug fix | `fix/descricao` | `fix/discord-oauth-csrf` |
| Docs | `docs/descricao` | `docs/api-endpoints` |
| Release | `release/x.y.z` | `release/1.0.0` |
| Hotfix | `hotfix/descricao` | `hotfix/validate-timeout` |

### Workflow

- `main` -- branch de producao, protegida, deploy automatico.
- `develop` -- branch de desenvolvimento, deploy para staging.
- Feature branches saem de `develop`, voltam via PR.
- PRs requerem pelo menos 1 approval (quando houver time).
- Squash merge como padrao em PRs.

---

## Testes

### Framework: Vitest

```typescript
// license-service.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { LicenseService } from './license-service';

describe('LicenseService', () => {
  describe('validateLicense', () => {
    it('should return valid for active license with matching binding', async () => {
      // Arrange
      const service = new LicenseService(mockDb);

      // Act
      const result = await service.validate({
        licenseKey: 'LIC-TEST-xxxxxxxxxxxx',
        cfxLicense: 'cfxk_test123',
        serverIp: '127.0.0.1:30120',
        resourceName: 'test-script',
      });

      // Assert
      expect(result.valid).toBe(true);
    });
  });
});
```

### Regras de Teste

- **Unit tests** para services e utils -- mockar dependencias externas (Firestore, APIs).
- **Integration tests** com **Firebase Emulator Suite** para fluxos completos (compra -> licenca -> validacao).
- **Sem testes para codigo trivial** -- getters, constantes, tipos.
- **Arrange / Act / Assert** como padrao de organizacao.
- **Test files co-localizados** -- `*.test.ts` ao lado do arquivo testado.
- **Coverage target:** 80% em services, nao obrigatorio em components UI.

---

## Docs Relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) -- estrutura geral do sistema
- [DEPLOYMENT.md](./DEPLOYMENT.md) -- CI/CD e hooks de pre-commit
- [API.md](./API.md) -- endpoints que seguem estas convencoes
