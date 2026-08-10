# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NexSolve AI is an AI-powered platform that decomposes complex problems into structured tree hierarchies and generates multi-provider AI solutions. Implements a multi-tier subscription model (FREE/PRO/ENTERPRISE) with credit-based billing and Stripe integration.

**Core Stack:** Next.js 16 (App Router) + TypeScript | PostgreSQL + Prisma ORM | NextAuth.js (Google OAuth + Email/Password) | Multi-provider AI (Claude primary, OpenAI/Gemini fallback) | Tailwind CSS + shadcn/ui | Vercel Blob | Stripe | Pusher (optional real-time)

## Development Commands

```bash
npm run dev              # Start dev server
npm run build            # Production build

npm run test             # All unit + integration tests (Vitest)
npm run test:unit        # Unit tests only (__tests__/unit/)
npm run test:integration # Integration tests only (__tests__/integration/)
npm run test:e2e         # Playwright E2E tests
npm run test:watch       # Vitest watch mode
npm run test:coverage    # Coverage report

npm run lint             # ESLint
npm run lint:fix         # Auto-fix lint issues
npm run format           # Prettier format all files
npm run format:check     # Check formatting without writing
npm run type-check       # tsc --noEmit
npm run validate         # Full CI: type-check + lint + format:check + test

make dev                 # All Makefile shorthands available
```

**Pre-commit hooks** (Husky at `.husky/pre-commit`): `check-env.js` → `type-check` → `lint` → `format:check` → `test`. All must pass. Run `make validate` for same sequence.

**Database commands:**
```bash
npm run db:generate     # Prisma generate
npm run db:push         # Push schema (no migration)
npm run db:migrate      # Create migration
npm run db:migrate:prod # Deploy migrations
npm run db:studio       # Prisma Studio GUI
npm run db:seed         # Seed with tsx prisma/seed.ts
npm run db:reset        # Reset DB (drops all data)
```

**Makefile targets:** `install`, `dev`, `build`, `start`, `clean`, `db-setup`, `db-migrate`, `db-studio`, `db-seed`, `db-reset`, `test`, `test-unit`, `test-e2e`, `test-coverage`, `lint`, `lint-fix`, `format`, `type-check`, `validate`, `docker-build`, `docker-up`, `docker-down`, `docker-logs`.

**Node version:** 18.18.0+ (`.nvmrc`).

## Architecture & Key Patterns

## Project Structure

```
app/                          # Next.js App Router
├── (auth)/signin, signup     # Authentication pages
├── dashboard/                # Protected hub (own layout, error, loading)
│   ├── analytics/            # Analytics dashboard
│   ├── new/                  # Create problem
│   ├── problems/[id]/        # Problem workspace + chat + compare
│   ├── settings/             # Settings (own layout, sub: billing, api-keys, integrations, webhooks)
│   ├── teams/                # Team management
│   └── templates/            # Template gallery
├── share/[token]/            # Public problem share view
├── api/                      # API routes (problems, auth, cron, stripe, integrations)
├── layout.tsx                # Root: AuthProvider → ThemeProvider → Toaster → InstallPrompt
├── globals.css               # Tailwind + CSS variables
├── page.tsx                  # Landing page
└── offline/                  # PWA offline fallback

components/                   # Domain-grouped UI
├── ui/                       # 22 Radix-based atomic components (accordion, button, dialog, etc.)
├── layout/                   # Navs (public, dashboard, mobile, settings), footer
├── providers/                # AuthProvider, ThemeProvider
├── pwa/                      # InstallPrompt, ServiceWorkerRegister
├── comments/                 # Threaded comments with @mention autocomplete
├── billing/ + credits/       # Credit display, upgrade gates
├── integrations/             # OAuth integration cards, webhook config
├── realtime/                 # Pusher presence-avatars
└── share-export/             # Share & export buttons

lib/                          # Core application logic
├── claude.ts                 # Multi-provider AI (anthropic/openai/google/openai-compatible)
├── auth.ts                   # NextAuth config (JWT, Google OAuth + credentials)
├── prisma.ts                 # Singleton Prisma client
├── credits.ts                # Credit deduction/bonus/reset logic
├── billing-guard.ts          # Subscription tier + credit check before AI calls
├── encryption.ts             # AES-256-GCM for OAuth tokens & API keys
├── url-security.ts           # SSRF prevention (block private IPs)
├── cache.ts                  # In-memory singleton with TTL constants
├── rate-limit.ts             # In-process sliding window per-tier
├── permissions.ts            # Team role + problem access checks (5min cache)
├── ai-retry.ts               # Exponential backoff with jitter + fallback chain
├── ai-usage-logger.ts        # Logs tokens/cost per call to DB
├── ai-config.ts              # Resolves active provider/model from env/config
├── logger.ts                 # Structured logging
├── utils.ts                  # cn(), formatDate, truncate, generateId
├── web-push.ts               # VAPID push notifications (no-op without keys)
├── pusher.ts / pusher-client.ts  # Real-time server + client config
├── hooks/                    # Custom React hooks
│   ├── use-debounce.ts       # Debounce with configurable delay
│   ├── use-problem-presence.ts  # Pusher who-is-watching tracking
│   └── use-realtime-nodes.ts # Live node status updates via Pusher
├── api-auth/                 # Bearer token auth against ApiKey table (bcrypt)
├── integrations/             # OAuth state, Slack/Jira/Linear/Notion, webhook dispatch
└── index.ts                  # Re-exports

types/                        # Custom TypeScript types
├── index.ts                  # Prisma enum unions + frontend interfaces (ProblemNode, ChatMessage, etc.)
└── next-auth.d.ts            # Session.user { id, onboarded } augmentation

public/                       # Static assets
├── sw.js                     # Custom service worker (network-first pages, cache-first assets, push)
└── manifest.json             # PWA manifest (standalone, shortcuts, indigo theme)

prisma/schema.prisma          # 30 models: User, Problem, Solution, AIResponse, Subscription, etc.
```

### Multi-Provider AI System

Unified interface at `lib/claude.ts` supporting four providers: `anthropic`, `openai`, `google`, `openai-compatible`.

- **Provider selection**: `AI_PROVIDER` env var, overridable per-user (encrypted in User table)
- **Retry**: Exponential backoff with jitter (`lib/ai-retry.ts`) — retries on 429, 5xx, timeouts, network errors. Primary → fallback chain (`FALLBACK_MAP`) when primary exhausted
- **Streaming**: All providers stream via SSE (`text/event-stream`), with `[DONE]` sentinel + usage JSON
- **Key functions**: `sendClaudeMessage()` (non-streaming), `sendClaudeMessageStream()` (streaming), `decomposeProblemWithUsage()` (problem → structured tree, Zod-validated), `generateSolutionWithUsage()` (node → solution)
- **Cost tracking**: `lib/ai-usage-logger.ts` — `logAiUsage()` writes to `AiUsageLog` + upserts `MonthlyBudget` for PRO tier enforcement. Token costs from `TOKEN_COSTS` map (falls back to conservative estimates)

### Subscription & Billing

Three tiers checked via `chargeAi()` in `lib/billing-guard.ts`:

1. **FREE** (`lib/credits.ts`): 10 credits/month (cron-reset at `app/api/cron/reset-credits/`). Atomic deduction via SERIALIZABLE Prisma transaction. Costs: decompose=1, solution=1, chat=1, compare=3. Hard block at 0 (402 Payment Required).
2. **PRO**: Unlimited AI calls until `MonthlyBudget.blockedAt` set by cron (`app/api/cron/cost-check/`). Soft block with 429.
3. **ENTERPRISE**: Bypasses all AI usage checks.

**Guard pattern** — every AI-consuming endpoint must call:
```typescript
const charge = await chargeAi({ userId, operation: "decompose" });
if (!charge.ok) return NextResponse.json(chargeErrorResponse(charge).body, { status: chargeErrorResponse(charge).status });
```

**Credit packs**: pack_100 (100/$5), pack_500 (500/$20), pack_1000 (1000/$35) — defined in `lib/credits.ts`. Stripe products/price IDs in env vars.

### Authentication & Authorization

- **NextAuth.js** with JWT strategy (`lib/auth.ts`) — no DB sessions. Google OAuth + Email/password (bcrypt, credentials provider)
- **JWT callbacks**: Fetches `user.onboarded` on sign-in. Session exposes `user.id` and `user.onboarded`
- **New users** redirected to `/onboarding` if `onboarded === false`
- **API auth**: `getServerSession(authOptions)` on every protected route
- **Permissions**: `lib/permissions.ts` — `getUserSubscriptionTier()` (5min cache), `canUserCreateProblem()`, `hasTeamPermission()`, `canUserAccessProblem()`
- **API Keys**: Enterprise users — bearer token via bcrypt `keyHash` in `ApiKey` table

### In-Memory Caching

`lib/cache.ts` — Singleton `MemoryCache` (assigned to `globalThis.__memoryCache` to survive hot-reloads). TTL constants: SHORT=60s, MEDIUM=300s, LONG=1800s, DAY=86400s. Used by permissions, subscription tier, team roles.

### Rate Limiting

`lib/rate-limit.ts` — In-process sliding window (Map-based). Per-tier: FREE=5/day, PRO=50/day, ENTERPRISE=unlimited. Periodic window cleanup every 60s.

### Problem Tree Structure

Stored as JSON in `Problem.treeData`:
```typescript
{ id: string, title: string (≤300), description: string (≤2000), children: Array<...> }
```
Node status tracked at `app/api/problems/[id]/nodes/[nodeId]/status/` — values: TODO | IN_PROGRESS | COMPLETED | BLOCKED. Solutions cached in `AIResponse` table (keyed by `problemId` + `nodeId`): cache hit → skip AI call + billing charge.

### Docker

Three-stage build (`node:18-alpine`): `deps` (npm ci) → `builder` (prisma generate + next build) → `runner` (nextjs user, port 3000). Uses `.next/standalone` — ensure `output: "standalone"` is set in `next.config.mjs` if not already.

### Database Schema Highlights

**Core models** (Prisma in `prisma/schema.prisma`, 30 models, all `@@map("snake_case")`):
- `User`: Auth, encrypted AI config (provider/apiKey/model/url/cost), subscription tier, onboarding flag
- `Problem`: Tree data (JSON), status, ownership, team, share token
- `Solution`: Versioned per-node, active flag
- `AIResponse`: Cached AI responses with token usage
- `Subscription`: Stripe integration, tier, status, billing period
- `CreditBalance` + `CreditTransaction`: Atomic credit system (SERIALIZABLE isolation)
- `MonthlyBudget`: PRO cost tracking + blocking, composite PK (userId, month)
- `Team` + `TeamMember`: Roles OWNER/EDITOR/VIEWER
- `ApiKey`: Bcrypt-hashed keys for Enterprise
- `AiConversation` + `AiMessage`: Per-node chat history
- `SolutionVariant`: Multiple solution approaches per node
- `ActivityLog`: Node status changes, solution generations

### PWA & Offline

- **Service worker** at `public/sw.js` (custom, no Workbox): network-first for pages (caches for offline fallback to `/offline`), cache-first for `_next/static/` and image assets, never-cache for Pusher auth and Stripe routes
- **Push notifications**: Service worker parses JSON push payloads, supports notification clicks navigating to dashboard URLs
- **Manifest** at `public/manifest.json`: standalone display, shortcuts to New Problem and Dashboard
- **Note**: `public/icons/` directory exists but is empty — push notification icon references will 404

### API Routes

All under `app/api/`. Key patterns:
- **Protected routes**: Call `getServerSession(authOptions)` + `chargeAi()` before AI operations
- **Public routes**: `/api/auth/*` (NextAuth), `/api/stripe/webhook` (Stripe webhook, uses raw body), `/api/cron/*` (secured by `CRON_SECRET`)
- **Error format**: `{ error: string }` with status 400/402/403/404/429/500
- **SSE streaming**: `text/event-stream` with `data: {"token":"..."}\n\n`, then `data: [DONE]\n\n`, then usage JSON line
- **Route groups**: `app/api/problems/[id]/nodes/[nodeId]/status` for node status updates, `app/api/problems/[id]/chat` for per-node AI conversation, `app/api/problems/[id]/compare` for solution variant comparison

### Testing Configuration

- **Vitest** (`vitest.config.ts`): `node` environment (not jsdom), globals enabled. Coverage on `lib/**` and `app/api/**`. Uses `@/` path alias mapped to project root. Setup file at `__tests__/setup.ts`.
- **Playwright** (`playwright.config.ts`): Chromium + Mobile Safari (iPhone 13), `fullyParallel: false`, 2 retries in CI, web server auto-starts `npm run dev` (120s timeout). Screenshots on failure, trace on first retry.

### Security

1. **OAuth tokens** encrypted with AES-256-GCM via `ENCRYPTION_KEY` (`lib/encryption.ts`)
2. **CSP + security headers** in `next.config.mjs`: HSTS (2yr, preload), strict Referrer-Policy, Permissions-Policy (blocks camera/mic/geo), CSP allowing Stripe/PostHog/Anthropic/OpenAI/Google/Pusher/Sentry. `unsafe-eval` only in dev (Turbopack HMR).
3. **Custom AI endpoints** validated via `lib/url-security.ts` (SSRF prevention — block private IPs, validate URL format)
3. **Rate limiting**: In-process sliding window (`lib/rate-limit.ts`)
4. **API authentication**: Bearer token matched against bcrypt `keyHash`
5. **Input validation**: Zod schemas on all API routes
6. **CSP headers** in `next.config.mjs`

### Integration System

OAuth-based: Slack, Jira, Linear, Notion + Zapier. Flow: `connect/[provider]` → `callback/[provider]`. Token storage AES-256-GCM encrypted. CSRF prevention via `OAuthState` table with expiring nonces. Webhooks: Enterprise users configure per-event endpoints, HMAC-signed.

### Push Notifications

`lib/web-push.ts` — web-push with VAPID. All functions safe to call without VAPID keys (no-op when unconfigured). Prunes dead subscriptions (410/404) automatically.

### Team Collaboration

Problems optionally assigned to teams. Permission checks via `lib/permissions.ts` with in-memory caching. Optional Pusher real-time presence. Comments support @mentions with notifications.

### Analytics & Observability

- `lib/analytics.ts` + `lib/observability.ts` — Application event tracking
- `lib/posthog.ts` — PostHog (requires `POSTHOG_API_KEY`)
- `lib/ab-test.ts` + `lib/experiments.ts` — A/B testing framework
- `lib/progress.ts` — Problem tree progress tracking with `ActivityLog`

## Code Conventions

- **API routes**: Return `{ error: string }` on failure with appropriate status (402, 429, 403, 404, 500)
- **Authentication**: `getServerSession(authOptions)` in API routes, never client-side session access
- **Streaming**: `text/event-stream` SSE — `data: {"token":"..."}\n\n`, final `data: [DONE]\n\n`, then usage JSON
- **Billing guard**: Every AI-consuming endpoint must `await chargeAi()` before calling the AI provider
- **Token usage**: Always `await logAiUsage()` after successful AI response
- **Transactions**: Prisma `$transaction` with `SERIALIZABLE` isolation for credit operations
- **Idempotency**: Pass `externalId` (request ID) to `chargeAi()` / `deductCredits()` to prevent double-charging on retries
- **Type safety**: Import types from `@prisma/client` or `@/types`. Use `catch (error: unknown)` with `error instanceof Error` narrowing
- **Path aliases**: `@/` for all imports (configured in tsconfig.json)
- **Formatting**: Prettier with semi, trailingComma: "es5", singleQuote: false, printWidth: 100
- **Editor**: .editorconfig (2-space indent, LF line endings)

## Environment Variables

**Required:** `DATABASE_URL`, `NEXTAUTH_SECRET` (`openssl rand -base64 32`), `NEXTAUTH_URL` (http://localhost:3000 for dev), `ANTHROPIC_API_KEY` (or set `AI_PROVIDER` + corresponding key)

**AI Provider:** `AI_PROVIDER` (openai/google/openai-compatible), `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `OPENAI_BASE_URL` (SSRF-validated), `ANTHROPIC_MODEL`, `OPENAI_MODEL`, `GOOGLE_MODEL`

**Auth:** `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`

**Stripe:** `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_PRO`, `STRIPE_PRICE_ID_ENTERPRISE`

**Optional:** `ENCRYPTION_KEY` (`openssl rand -hex 32`), `VAPID_*` keys, `CRON_SECRET`, `PUSHER_*`, `POSTHOG_API_KEY`, `SENTRY_DSN`
