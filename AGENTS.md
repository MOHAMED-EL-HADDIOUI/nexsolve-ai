# AGENTS.md

Guide for AI coding agents working in NexSolve AI.

## Project Overview

NexSolve AI — Next.js 16 (App Router) + TypeScript + PostgreSQL/Prisma + NextAuth.js + multi-provider AI (Anthropic/OpenAI/Google). Three-tier billing (FREE/PRO/ENTERPRISE) with Stripe and an atomic credit system.

> No Cursor rules (`.cursor/rules/` or `.cursorrules`) or GitHub Copilot instructions (`.github/copilot-instructions.md`) exist in this repo.
> No `opencode.json` or `.opencode/` config exists — this file is the primary agent instruction source.

## Build / Lint / Test Commands

```bash
npm run dev              # Start dev server (Turbopack)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # ESLint via eslint.config.mjs
npm run lint:fix         # Auto-fix lint issues
npm run format           # Prettier write all
npm run format:check     # Prettier check only
npm run type-check       # TypeScript check (--incremental false)
npm run validate         # Full CI gate: type-check + lint + format:check + test
npm run clean            # Remove .next and node_modules
```

### Testing

```bash
npm run test              # All Vitest unit + integration tests
npm run test:unit         # Unit tests only (__tests__/unit/)
npm run test:integration  # Integration tests only (__tests__/integration/)
npm run test:watch        # Vitest watch mode
npm run test:coverage     # Coverage report (covers lib/ and app/api/)
npm run test:e2e          # Playwright E2E tests
npm run test:e2e:ui       # Playwright UI mode
```

Vitest runs in `node` environment (not jsdom). E2E tests run serially (`fullyParallel: false`) with Chromium and Mobile Safari projects.

**Single test file:**

```bash
npx vitest run __tests__/unit/credits.test.ts
npx vitest run __tests__/integration/billing-guard.test.ts
```

**Single test by name:**

```bash
npx vitest run -t "should deduct credits atomically"
```

**Single E2E file:**

```bash
npx playwright test __tests__/e2e/auth.spec.ts
```

### Database

```bash
npm run db:generate       # Regenerate Prisma client
npm run db:push           # Push schema to DB
npm run db:studio         # Open Prisma Studio
npm run db:migrate        # Dev migration
npm run db:migrate:prod   # Production migration
npm run db:seed           # Seed database
npm run db:reset          # Reset database
```

## Pre-commit Hooks

Husky runs `.husky/pre-commit` sequentially — all must pass:

1. `node scripts/check-env.js`
2. `npm run type-check`
3. `npm run lint`
4. `npm run format:check`
5. `npm run test`

## Code Style

### Formatting

Prettier (`.prettierrc.json`) / EditorConfig (`.editorconfig`):

- Semicolons: always
- Quotes: double
- Trailing commas: ES5
- Print width: 100
- Indent: 2 spaces (no tabs)
- Arrow parens: always
- Line endings: LF
- Insert final newline

### ESLint

Flat config in `eslint.config.mjs` (ESLint 9+). Notable rules:

- `@typescript-eslint/no-explicit-any`: warn
- `@typescript-eslint/no-unused-vars`: warn with `^_` ignore pattern for args, caught errors, and vars

### TypeScript

- Strict mode enabled (`strict: true`)
- Path alias `@/*` maps to project root; avoid relative imports
- Import types with `type`: `import type { User } from "@prisma/client"`
- Error handling: `catch (error: unknown)` and narrow with `error instanceof Error`
- No inline type duplication; prefer `@prisma/client` or `@/types`

### Naming Conventions

| Element          | Convention         | Examples                                           |
| ---------------- | ------------------ | -------------------------------------------------- |
| Files (lib/api)  | `kebab-case.ts`    | `billing-guard.ts`, `ai-usage-logger.ts`           |
| Components       | `kebab-case.tsx`   | `theme-toggle.tsx`, `progress-bar.tsx`             |
| API routes       | `route.ts`         | `app/api/problems/route.ts`                        |
| Functions        | `camelCase`        | `chargeAi`, `deductCredits`, `sendClaudeMessage`   |
| Types/Interfaces | `PascalCase`       | `ChargeResult`, `ClaudeMessage`                    |
| Constants        | `UPPER_SNAKE_CASE` | `CREDIT_COSTS`, `TIER_LIMITS`, `TTL`               |
| Prisma models    | `PascalCase`       | `CreditBalance`, `AiUsageLog`                      |
| DB tables        | `snake_case`       | `credit_balances`, `ai_usage_logs` (via `@@map()`) |

### Imports Order

1. `@/` path aliases (project code)
2. Next.js imports (`next/server`, `next-auth`)
3. Third-party (`zod`, `stripe`, `@prisma/client`)
4. Relative imports (last resort)

### Components

- Follow shadcn/ui patterns: `cva` for variants, `forwardRef` for refs
- Use `cn()` from `@/lib/utils` for class merging (tailwind-merge + clsx)
- UI primitives live in `components/ui/`, feature components in domain folders

## API Route Pattern

Every AI-consuming route follows this order:

1. Parse body with Zod `safeParse` (400 on failure)
2. Authenticate with `getServerSession(authOptions)` (401)
3. Authorize via `@/lib/permissions`
4. Billing guard: `await chargeAi()` (402 / 429)
5. Execute business logic
6. Log usage: `await logAiUsage()`
7. Return `NextResponse.json()`
8. Catch: `console.error()` + `{ error: "message" }` with 500

```typescript
const charge = await chargeAi({ userId, operation: "decompose" });
if (!charge.ok) {
  const err = chargeErrorResponse(charge);
  return NextResponse.json(err.body, { status: err.status });
}
```

Operations: `decompose` (1 credit), `solution` (1), `chat` (1), `compare` (3).

## Testing Conventions

- Vitest for unit/integration; Playwright for E2E
- Global setup in `__tests__/setup.ts` mocks navigation/auth
- Use `vi.hoisted()` for state before `vi.mock()` calls
- Mock Prisma with `vi.mock("@/lib/prisma")`; simulate `$transaction` by invoking the callback
- Mock permissions with `vi.mock("@/lib/permissions")`
- Factories in `__tests__/factories/index.ts`
- Unit: `__tests__/unit/*.test.ts`; Integration: `__tests__/integration/*.test.ts`; E2E: `__tests__/e2e/*.spec.ts`

## Key Files

| File                     | Purpose                                            |
| ------------------------ | -------------------------------------------------- |
| `lib/claude.ts`          | Multi-provider AI client (streaming/non-streaming) |
| `lib/billing-guard.ts`   | `chargeAi()` billing gate                          |
| `lib/credits.ts`         | Atomic credit deduction (SERIALIZABLE tx)          |
| `lib/permissions.ts`     | Subscription tiers, team roles, access checks      |
| `lib/ai-usage-logger.ts` | Token/cost logging + `logAiUsage()`                |
| `lib/ai-costs.ts`        | Cost calculation + monthly budget caps             |
| `lib/ai-retry.ts`        | AI provider retry/circuit-breaker logic            |
| `lib/auth.ts`            | NextAuth config (Google OAuth + credentials)       |
| `lib/stripe.ts`          | Stripe client + webhook helper                     |
| `lib/encryption.ts`      | AES-256-GCM encrypt/decrypt                        |
| `lib/url-security.ts`    | SSRF prevention                                    |
| `lib/prisma.ts`          | Prisma client singleton                            |
| `prisma/schema.prisma`   | Database schema                                    |
| `types/index.ts`         | Shared TypeScript interfaces                       |

## Security Checklist

- Encrypt OAuth tokens with AES-256-GCM (`lib/encryption.ts`)
- Hash API keys with bcrypt — never store plaintext
- Validate custom AI endpoints against SSRF (`lib/url-security.ts`)
- Zod validation on every API route; never commit secrets
- CSP headers configured in `next.config.mjs`

## Node Version

Required: Node `18.18.0` (see `.nvmrc`). CI runs on Node 20.
