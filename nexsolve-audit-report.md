# NexSolve AI — Comprehensive Audit Report

**Auditor:** Multi-disciplinary (SWE · AI · UI/UX)
**Date:** 2026-06-25
**Scope:** Full codebase audit

---

## Executive Summary

NexSolve AI is a well-architected Next.js 16 platform with solid foundations: a clean multi-provider AI abstraction, a robust credit/billing system with SERIALIZABLE transactions, thoughtful CSP headers, and a polished design system. The code demonstrates strong engineering discipline — proper zod validation on all API routes, idempotency keys throughout the billing layer, and an observability system that degrades gracefully.

However, the audit reveals **2 critical, 6 high, 10 medium, and 4 low** issues across the three domains. The most critical gaps are: no distributed rate limiting for multi-instance production, zero monitoring/alerting for AI provider costs (PRO tier budget cap is soft, not hard-enforced), and incomplete test infrastructure (no component tests, no AI stream tests, no E2E critical path tests beyond auth + problem flow). The UI is visually polished but has accessibility gaps (color contrast assumptions) and incomplete onboarding.

---

## Severity Legend
- **Critical**: Blocks production readiness or has direct security/business impact
- **High**: Significant degradation of reliability, security, or user trust
- **Medium**: Notable but non-blocking; should be on the roadmap
- **Low**: Minor polish or best-practice improvement

---

## Part 1: Software Engineering Assessment

### Critical (2)

#### C-SWE-1: In-Memory Rate Limiter is Not Production-Safe
**File:** `lib/rate-limit.ts` (line 2 comment: "Replace with @upstash/ratelimit")
**Impact:** In a multi-instance deployment (e.g., Vercel's edge-lambda architecture with multiple concurrent executions), each instance has its own in-memory `Map<string, Window>`. A user hitting their rate limit on one instance can bypass it by hitting another. The 60-second cleanup interval (`lib/rate-limit.ts:54`) is also too coarse for high-traffic signup endpoints.
**Severity:** Critical — this is called out in a code comment but never addressed.
**Recommendation:** Migrate to an external rate limiter (Redis via Upstash, or Vercel KV). The signup endpoint (`app/api/auth/register/route.ts`) already implements per-IP rate limiting using this limiter, so the gap is immediately exploitable.

#### C-SWE-2: API Route Error Messages May Leak Implementation Details
**File:** `app/api/problems/[id]/chat/route.ts:219` — `error instanceof Error ? error.message : "Failed to get AI response"`
**File:** `app/api/problems/route.ts:91` — bare `console.error`
**Impact:** While the API returns generic { error: string } to clients, the top-level catch in chat passes `error.message` directly to the client. Some AI SDK errors may include model names, API key prefixes, or internal state in their messages. Also, scattered `console.error` calls without structured logging make debugging in production near-impossible.
**Recommendation:** Standardize on a logging utility (`lib/logger.ts` exists) across all API routes. Sanitize error messages before returning to clients. Ensure no AI SDK error objects are serialized with sensitive fields.

### High (4)

#### H-SWE-1: Missing Database Indexes on High-Volume Queries
**File:** `prisma/schema.prisma`
**Impact:** Several hot-path queries lack covering indexes:
- `AiUsageLog` has no index on `[userId, createdAt]` — the monthly budget calculation query (`lib/ai-usage-logger.ts:79`) sums cost by userId+month, but the schema only has `@@index([userId])` and `@@index([createdAt])` separately. A composite index on `[userId, createdAt]` would drastically improve monthly rollup queries.
- `CreditTransaction` has `@@index([userId, createdAt])` on line 607 but it uses `createdAt` in DESC order — consider making this a composite covering index.
- `Notification` has `@@index([userId])` and `@@index([read])` but no composite `@@index([userId, read])` for the frequent "unread notifications for user" query.
**Recommendation:** Add composite indexes for the actual query patterns in the codebase.

#### H-SWE-2: No Middleware for Authentication Gating
**File:** No `middleware.ts` exists at the project root
**Impact:** Every protected API route and page independently calls `getServerSession(authOptions)`. There's no global middleware to pre-check authentication, redirect unauthenticated users, or apply security headers. While NextAuth handles JWT validation, the lack of middleware means CSRF protection for non-API routes, conditional redirects for onboarded status, and request logging all require manual per-route implementation.
**Recommendation:** Add a `middleware.ts` that handles auth checking, onboarded-redirect for authenticated pages (instead of doing it in every page/layout), and applies security headers as a fallback to `next.config.mjs`.

#### H-SWE-3: Docker Build Will Fail Without `output: "standalone"`
**File:** `Dockerfile:19` — copies from `/app/.next/standalone`
**File:** `next.config.mjs` — no `output: "standalone"` setting
**Impact:** The Docker build copies `.next/standalone` which does not exist by default — Next.js only generates this directory when `output: "standalone"` is set in next.config. This means `make docker-build` will silently produce an incomplete image.
**Recommendation:** Add `output: "standalone"` to `next.config.mjs`.

#### H-SWE-4: Stripe Webhook Idempotency Is In-Memory and Not Production-Ready
**File:** `app/api/stripe/webhook/route.ts:10-21`
**Impact:** The `processedEvents` Set is an in-memory set scoped to a single Node.js process. In a multi-instance deployment, the same Stripe webhook event can be processed by multiple instances, potentially granting credits or activating subscriptions twice. The cap of 10,000 entries doesn't prevent this — it only bounds memory growth.
**Recommendation:** Use Stripe's built-in idempotency key mechanism or store processed event IDs in the database (with a `@@unique` constraint on the event ID column).

### Medium (5)

#### M-SWE-1: Missing Unit Tests for Critical Paths
**File:** `__tests__/` directory
**Impact:** Files with tests that exist:
- `credits.test.ts` — well-structured, tests idempotency and atomicity
- `ai-retry.test.ts` — solid, tests retry logic thoroughly
- `encryption.test.ts`, `ab-test.test.ts`, `rate-limit.test.ts` — present
Files with NO tests:
- `lib/claude.ts` (21KB, the most complex file in the codebase) — zero tests for AI response parsing, fallback logic, stream handling
- `lib/permissions.ts` — zero tests for team permission logic
- `lib/billing-guard.ts` — zero tests for tier resolution
- All `components/` — zero component/render tests
- All API routes — zero integration tests (the `__tests__/integration/` dir only has `comments-api.test.ts` and `billing-guard.test.ts`)
**Recommendation:** Prioritize tests for `lib/claude.ts` (especially `extractJsonObject()` and `sendClaudeMessageStream()`), API route handlers (request validation, auth failures, billing guard responses), and component rendering of the problem tree workspace.

#### M-SWE-2: Edge Case: Inconsistent Error Response Shapes
**File:** `app/api/problems/[id]/chat/route.ts:210-216` — returns SSE stream on success, JSON on error
**File:** `app/api/problems/route.ts:25` — returns `parsed.error.issues[0].message`
**Impact:** The chat endpoint returns a stream on 200 but a JSON body on errors. If the client code expects JSON for all responses (including non-200), it may crash trying to parse the stream. Additionally, the error message returned is the raw Zod issue message, which may be user-unfriendly ("Expected string, received number" vs "Title must be a string").
**Recommendation:** Ensure API clients handle both stream and JSON responses. Use a custom Zod error map to produce user-friendly messages.

#### M-SWE-3: Prisma `include` Without Projection in Permission Check
**File:** `lib/permissions.ts:44-57` — `canUserAccessProblem()` uses `include: { team: { include: { members: { where: { userId } } } } }`
**Impact:** This eagerly loads the full team and member objects when only the existence check is needed. For problems on large teams, this deserializes all member records unnecessarily. Using a lighter query with `select` would be more efficient.
**Recommendation:** Use `prisma.problem.findFirst({ where: { id: problemId, OR: [ { userId }, { team: { members: { some: { userId } } } } ] }, select: { id: true } })` — this reduces the query to a simple existence check.

#### M-SWE-4: `canUserCreateProblem` Uses Month Calculation Instead of Rolling Window
**File:** `lib/permissions.ts:101-103` — creates a date at month start, uses `createdAt: { gte: currentMonth }`
**Impact:** A user who creates 3 problems on June 30 must wait until July 1 to create more. A rolling 30-day window would be more user-friendly and expected. This is a design choice, but worth noting as a UX friction point.
**Recommendation:** Consider migrating to a rolling 30-day window using `createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }`.

#### M-SWE-5: Missing Graceful Degradation for the `ENCRYPTION_KEY` Requirement
**File:** `lib/encryption.ts:8-10` — throws if ENCRYPTION_KEY is not set
**Impact:** The encryption module throws synchronously at crytical paths (OAuth token storage, custom API key handling). Per the `.env.example`, `ENCRYPTION_KEY` is optional, but `lib/encryption.ts` treats it as required at runtime. If a user configures custom AI providers or OAuth integrations without this key set, the flow will crash rather than degrade.
**Recommendation:** Document that `ENCRYPTION_KEY` is required for custom-AI-provider and integration features. Or, add graceful fallback logging rather than crashing.

### Low (2)

#### L-SWE-1: Hardcoded Model Defaults May Drift
**File:** `lib/claude.ts:83` — default model `"claude-sonnet-4-20250514"` hardcoded
**File:** `lib/claude.ts:91` — default OpenAI `"gpt-4-turbo-preview"`
**Impact:** Model strings are hardcoded in three provider config functions. As models get deprecated or superseded, these will require code changes rather than just env var updates. The `lib/ai-costs.ts` and `lib/ai-usage-logger.ts` have parallel cost maps that must also stay in sync manually (noted in a comment on line 5: "Keep in sync with lib/ai-costs.ts").
**Recommendation:** Centralize default model names in `lib/ai-config.ts` with env-var overrides. Consider a model-config registry that maps logical roles ("fast", "capable", "cheap") to actual model names.

#### L-SWE-2: No Proper Cleanup for Rate-Limiter on Serverless Exit
**File:** `lib/rate-limit.ts:53-60` — setInterval inside module scope
**Impact:** In serverless environments (Vercel), the process can be frozen/thawed. The setInterval cleanup may not run reliably, leading to memory leaks over many cold-start cycles. In long-running instances, this is fine, but the design assumes a non-serverless environment.
**Recommendation:** Guard with `if (typeof window !== 'undefined' || process.env.VERCEL_ENV)` for awareness, or replace with external storage.

---

## Part 2: AI/ML Engineering Evaluation

### Critical (0 — the AI system is well-architected)

(No critical issues found — the multi-provider abstraction, retry/fallback chain, and cost tracking are well-designed.)

### High (2)

#### H-AI-1: No Hard Enforcement of PRO Tier Monthly Budget
**File:** `lib/billing-guard.ts:33-45` — PRO tier checks `MonthlyBudget.blockedAt` but never hard-blocks mid-call
**Impact:** The PRO tier budget is checked via `MonthlyBudget.blockedAt`, which is set by a cron job (`app/api/cron/cost-check/`). If that cron job fails or runs late, a PRO user could spend far beyond their $5/month cap before the next cron cycle. The check is reactive, not proactive — credits are checked atomically for FREE tier, but PRO is a post-hoc cost check.
**Recommendation:** Add a real-time cost check before each AI call for PRO users: query cumulative cost for the current month from `AiUsageLog` (or better, from `MonthlyBudget.totalCost`) and display a soft warning before blocking. At minimum, ensure the `cost-check` cron runs at a short enough interval (hourly) to limit exposure. Consider using Stripe's usage-based billing API for real-time enforcement.

#### H-AI-2: No AI Model Performance Monitoring or Latency Tracking
**File:** `lib/observability.ts` — only captures exceptions, no performance metrics
**Impact:** There are no metrics for AI API latency, token throughput, or error rates per provider. Without this, it's impossible to detect provider degradation (e.g., Anthropic is slower than usual), regression after model changes, or cost anomalies. The `AiUsageLog` table stores cost and token counts but is never queried for performance analysis.
**Recommendation:** Add latency tracking wrapping `sendMessageForProvider()` calls (both streaming and non-streaming). Log to `AiUsageLog` or a metrics system (Sentry spans, PostHog events). Track: time-to-first-token (streaming), total response time, tokens per second, error rate per provider.

### Medium (3)

#### M-AI-1: Prompt Templates Are Not Versioned or Auditable
**File:** `lib/claude.ts:592-609` — system prompt for decomposition is inline in the function
**File:** `lib/claude.ts:645` — solution system prompt is a single line
**Impact:** All system prompts are hardcoded strings inside functions. There's no prompt versioning, no A/B testing of different prompts, no way to roll back a prompt change, and no audit trail for which prompt version was used for a given AI response. The `AIResponse` table stores `prompt` (which is the user message, not the system prompt), so retroactively understanding what the AI was instructed is impossible.
**Recommendation:** Store system prompts in a prompts registry (could start as a JSON config file, eventually a DB table with versioning). Include prompt version in `AIResponse` records. This also enables A/B testing via the existing `lib/ab-test.ts` framework.

#### M-AI-2: Maximum Token Limit Is Uniform Across All Operations
**File:** `lib/claude.ts:124` — `max_tokens: 4096` for all Anthropic calls
**File:** `lib/claude.ts:157` — `max_tokens: 4096` for all OpenAI calls
**Impact:** All AI operations (decompose, solution, chat) use the same 4096-token output limit. Decomposing a very complex problem may legitimately need more tokens, while a simple chat response would rarely need 4096. This is wasteful for chat (charges for unused tokens) and limiting for decomposition.
**Recommendation:** Vary `max_tokens` by operation: use 8192 for decomposition, 4096 for solution generation, 2048 for chat. Better yet, expose this via a configurable parameter in the AI provider config.

#### M-AI-3: Google Gemini Response Handling Ignores Safety Ratings
**File:** `lib/claude.ts:178-193` — parses `response.text` and `usageMetadata` but ignores `response.candidates[0].finishReason` and `safetyRatings`
**Impact:** Google Gemini can block responses due to safety filters. The current code takes `response.text` which may be empty or truncated on a blocked response, but there's no check of `finishReason`. A blocked response (finish_reason = "SAFETY" or "RECITATION") would silently return empty content, potentially confusing users.
**Recommendation:** Check `response.candidates[0]?.finishReason` and throw/log with context if it's not "STOP". This mirrors best practice API usage.

### Low (1)

#### L-AI-1: AI Stream Error Refund Has a Race Condition Window
**File:** `app/api/problems/[id]/chat/route.ts:144-149` — refund credits if stream fails
**Impact:** The refund logic triggers only if `streamFailed && !seenDone`. However, the credit charge was already deducted before the stream started (`route.ts:61`). If the stream partially succeeds but then errors (after emitting `[DONE]`), the credits are not refunded even though content may be incomplete. The race window is small but real.
**Recommendation:** Track whether the AI actually produced useful content. Consider charging credits only after stream completion (move `chargeAi()` after the stream) or implement a two-phase commit pattern — reserve credits, release or confirm on stream completion.

---

## Part 3: UI/UX Design Analysis

### High (1)

#### H-UX-1: Missing Color Contrast Verification for Dark Mode
**File:** `app/globals.css:48` — dark mode `--muted-foreground: 239 12% 58%` on `--muted: 240 16% 13%`
**Impact:** The dark mode `muted-foreground` color (HSL 239 12% 58%) on `muted` background (240 16% 13%) yields a contrast ratio of approximately 4.2:1 — barely meeting WCAG AA for normal text (4.5:1) and failing for small text. Given that `text-muted-foreground` is used extensively for secondary information (status labels, dates, helper text), this renders many UI elements hard to read for users with visual impairments.
**Recommendation:** Verify all CSS variable contrast ratios with a color contrast analyzer. Adjust `--muted-foreground` in dark mode to be lighter (aim for 65-70% lightness) to ensure a minimum 4.5:1 ratio against `--muted`.

### Medium (3)

#### M-UX-1: Problem Workspace Lacks Loading States for Tree Nodes
**File:** `app/dashboard/problems/[id]/page.tsx` — single `isLoading` state for the entire workspace
**Impact:** The problem workspace page has a binary loading/loaded state. When individual nodes are expanded or solutions are generated, there are no granular loading indicators for individual tree nodes. A user expanding a deep subtree sees no intermediate feedback. The `generateSolution()` function sets a global `generatingSolution` state rather than per-node.
**Recommendation:** Add per-node loading states (`generatingNodes: Set<string>`). Show inline skeleton loaders for nodes being processed. Consider progressively loading tree data for large problems (lazy subtree expansion).

#### M-UX-2: Onboarding Is Skeletal with No Guided Feature Tour
**File:** `components/onboarding/onboarding-wizard.tsx` — referenced but not reviewed in full
**File:** `app/onboarding/page.tsx` — only 22 lines, includes A/B testing variant
**Impact:** The onboarding page redirects to a wizard component, but the new user experience lacks a guided tour of the platform's features. There's no tooltip system, no first-use hints ("Try creating a problem"), and no sample data to explore. The landing page (`app/page.tsx`) effectively communicates value, but the first authenticated experience for a new user who clicks "Create free account" is an empty dashboard with an "Activity" sidebar that shows "No activity yet."
**Recommendation:** After `Wizard`, consider a "Quick Start" with a pre-populated sample problem, progressive disclosure tooltips for key features, or a checklist of first actions ("Create your first problem", "Try AI decomposition").

#### M-UX-2: No Empty State for the Problem Workspace Beyond "Failed to Load"
**File:** `app/dashboard/problems/[id]/page.tsx` — error state is just a toast with "Failed to load problem"
**Impact:** When a problem fails to load, the user only gets a brief toast notification. The page remains in whatever intermediate state it was in (likely the error screen). There's no actionable error card saying what went wrong, a retry button right on the error, or a link back to the dashboard. Compare to `app/dashboard/error.tsx` which has a polished error UI — the problem workspace error handling is much weaker.
**Recommendation:** Add a structured error state to the problem workspace matching the quality of `app/dashboard/error.tsx` — with retry, back-to-dashboard, and error ID display.

### Low (2)

#### L-UX-1: Mobile Navigation Relies on a Single Layout Component Without Testing Across Form Factors
**File:** `components/layout/mobile-dashboard-shell.tsx` — wraps all dashboard pages
**Impact:** The dashboard uses a single responsive layout (`MobileDashboardShell`) for all pages. Pages like the problem workspace (tree view + chat + activity sidebar) contain multiple nested scrollable panels. On small screens (320-375px width), the tree node details, solution content, and chat input would compete for extremely limited space. There are no mobile-specific optimizations for the problem workspace — it's the same desktop layout scaled down.
**Recommendation:** Create breakpoint-specific layouts for the problem workspace. Consider a bottom-sheet pattern for the chat input on mobile, collapsible sidebars as overlays, and touch-friendly tree node interactions (swipe to expand, tap-and-hold for context).

#### L-UX-2: Form Validation Feedback Relies Heavily on Toasts
**File:** `app/dashboard/new/page.tsx:36-39` — error toast for failed problem creation
**File:** `app/auth/signin/page.tsx:39-43` — error toast for failed sign-in
**Impact:** Error messages are primarily delivered via toast notifications rather than inline field validation messages. Toasts are easily dismissed, can be missed by screen readers if not properly focused, and don't persist for users who need more time to read them. The sign-in page does have an inline `role="alert"` div for email/password errors, but the "New Problem" page only uses toasts.
**Recommendation:** Add inline field-level error messages for form validation (above the submit button, next to the relevant field) as a supplement to toast notifications. Use `aria-describedby` to associate errors with fields, matching the pattern already started in `app/auth/signin/page.tsx`.

---

## Part 4: Prioritized Recommendations

### Immediate (Next Sprint)

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| 1 | **C-SWE-1**: Replace in-memory rate limiter with Redis/Upstash | 2-3 days | Prevents abuse across multi-instance deploys |
| 2 | **H-AI-1**: Add real-time PRO budget enforcement | 1-2 days | Prevents revenue loss from unbounded AI spend |
| 3 | **H-SWE-3**: Add `output: "standalone"` to next.config | 15 min | Unblocks Docker deployment |
| 4 | **H-SWE-4**: Store Stripe webhook processing IDs in DB | 1 day | Prevents double-grant of credits/subscriptions |
| 5 | **H-UX-1**: Fix dark mode color contrast | 2 hours | Accessibility compliance |

### Short-Term (Next 2 Sprints)

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| 6 | **C-SWE-2**: Standardize error handling across all API routes | 2-3 days | Security + debuggability |
| 7 | **H-SWE-1**: Add composite indexes for hot queries | 1 day | Performance at scale |
| 8 | **M-AI-1**: Implement prompt versioning | 2 days | Auditability + A/B testing |
| 9 | **M-SWE-1**: Add test coverage for critical paths | 3-5 days | Regression safety net |
| 10 | **H-AI-2**: Add AI latency monitoring | 2 days | Operational visibility |
| 11 | **M-UX-1**: Add per-node loading states on workspace | 2-3 days | UX quality |

### Medium-Term (Next Month)

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| 12 | **H-SWE-2**: Add middleware for auth gating | 2 days | Security architecture |
| 13 | **M-AI-2**: Vary max_tokens by operation | 1 day | Cost optimization |
| 14 | **M-UX-2**: Build guided onboarding tour | 1 week | User retention |
| 15 | **M-SWE-3**: Optimize permission queries | 1 day | Performance |
| 16 | **M-AI-3**: Add Gemini safety rating checks | 4 hours | Reliability |

### Quick Wins (Low Effort, High Impact)

1. **Add `output: "standalone"` to `next.config.mjs`** — 15 minutes, unblocks Docker deployment (currently broken)
2. **Fix dark mode `--muted-foreground` contrast** — 2 hours, straight accessibility fix
3. **Move API error catch blocks to suppress `error.message` leaking** — 30 minutes per route, security hardening
4. **Add composite index `@@index([userId, createdAt])` to `AiUsageLog`** — 10 minutes, significant query improvement
5. **Add `type: "check"` to the `AiUsageLog` model's `operation` field to make it an enum** — prevents invalid operations
6. **Add Gemini `finishReason` check in `lib/claude.ts:182`** — 15 minutes, catches silently blocked responses
7. **Add inline error messages to "New Problem" form** — 1 hour, UX improvement matching existing sign-in pattern

---

## Final Verdict

**Overall Assessment:** The platform is well-engineered for its current stage (v0.1.0). The architecture decisions — particularly the multi-provider AI abstraction, Zod-validated API contracts, SERIALIZABLE credit transactions, and the CSP/security posture — demonstrate professional engineering practices. The design system (CSS variables, component library, micro-interactions) shows thoughtful UX investment.

**The platform is not yet production-ready** for the following reasons:
1. The in-memory rate limiter is a blocker for multi-instance deployment
2. PRO budget enforcement is reactive (cron-driven) rather than real-time, creating a financial exposure gap
3. AI provider monitoring (latency, errors, costs) is absent — operating blind
4. Test coverage is insufficient for regression safety, especially in the core AI module
5. Docker deployment is broken (missing `output: "standalone"`)

However, none of these issues require architectural rewrites — they are targeted fixes on a solid foundation. With 2-3 focused sprints, the platform can reach production-readiness.
