# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Roofly** — Pan-African real estate management SaaS (property owners, tenants, agencies).
**Monorepo:** `frontend/` (React 18 + Vite) + `backend/` (Express + Node.js 24)
**Deployment:** Vercel — two separate projects in the same GitHub repo.
**Code language:** comments in French, variable/function names in English.

## Commands

### Monorepo root
```bash
npm run install:all   # Install all deps (frontend + backend)
npm run dev:frontend  # Start frontend only (port 5173)
npm run dev:backend   # Start backend only (port 3001)
```
> Use `--legacy-peer-deps` if you install packages individually in `frontend/` or `backend/`.
> Backend requires `--ignore-scripts` on systems without build tools (e.g. WSL2 without `make`): `cd backend && npm install --legacy-peer-deps --ignore-scripts`

### Frontend (`frontend/`)
```bash
npm run dev       # Dev server on port 5173
npm run build     # Production build
npm run lint      # TypeScript + ESLint
npm test          # Vitest + React Testing Library
npm test -- --run src/path/to/file.test.tsx  # Single test file
```

### Backend (`backend/`)
```bash
npm run dev       # Dev server on port 3001
npm run build     # TypeScript compilation
npm test          # Jest + Supertest
npm test -- --testPathPattern=path/to/file  # Single test file
npx prisma generate   # Regenerate Prisma client after schema changes
npx prisma db push    # Push schema to Supabase
npx prisma studio     # Open database GUI (localhost:5555)
```

## Testing & CI

- **Frontend tests**: Vitest + jsdom. Config `frontend/vitest.config.ts`, setup `frontend/src/test/setup.ts`.
  Tests colocated à côté du code (`*.test.ts[x]`). Exemple : `frontend/src/pages/messaging/messaging.helpers.test.ts` couvre les helpers `formatDateDivider`, `formatRelative`, `groupMessages` exportés depuis `MessagingPage.tsx`.
- **Backend tests**: Jest + ts-jest. Config `backend/jest.config.ts`, tests dans `backend/tests/*.test.ts`.
- **CI/CD**: `.github/workflows/ci.yml` — sur push/PR vers `main`/`dev`, job `frontend` (install → lint → vitest → build) et job `backend` (install → prisma generate → tsc --noEmit → jest).

## Messaging architecture

- `frontend/src/pages/messaging/MessagingPage.tsx` : UI unique avec liste de conversations + fil de discussion, regroupement par auteur, diviseurs de date, socket events (`conversation:join/leave`, `message:new`, `user:typing`), deep-link via `?conv=<id>`.
- `frontend/src/services/messaging.service.ts` : `getOrCreateConversation(receiverId)` permet depuis `PropertyListingPage` de contacter le propriétaire puis de rediriger vers `/messages?conv=<id>`.
- Backend : `backend/src/routes/messaging.routes.ts` + `backend/src/controllers/messaging.controller.ts` + `backend/src/socket/` pour les handlers Socket.IO.

## Architecture

### Tech Stack

**Frontend:**
- React 18 + TypeScript strict, React Router v6 (all routes lazy-loaded via `React.lazy`)
- UI: shadcn/ui + TailwindCSS, GSAP animations
- State: Zustand (auth, UI, currency, notifications stores)
- Data fetching: TanStack Query v5 + Axios with auth interceptors (staleTime 5 min, 1 retry)
- Forms: react-hook-form + Zod
- Real-time: Socket.IO client
- PDF generation: `@react-pdf/renderer`
- i18n: i18next (FR default + EN)
- Analytics: Plausible (traffic), PostHog (product), Meta Pixel (ads)
- Monitoring: Sentry (`@sentry/react`) — **must init in `main.tsx` before anything else**

**Backend:**
- Node.js 24 + Express + TypeScript strict
- DB: Supabase (PostgreSQL) via Prisma ORM
- Auth: Supabase Auth (email/password + Google OAuth)
- Cache/rate-limiting: Upstash Redis (required for Vercel serverless — no in-memory alternative)
- Real-time: Socket.IO
- Emails: Resend + React Email (11 templates in `src/emails/`)
- Monitoring: Sentry (`@sentry/node`) — **`src/instrument.ts` must be the first import in `index.ts`**

### Payments — African aggregators only (no Stripe)

| Aggregator | Coverage | Priority |
|-----------|----------|----------|
| CinetPay | BJ BF CM CI GN ML NE SN TG | 1 — Francophone Africa |
| FedaPay | BJ BF CI GN ML NE SN TG | 2 — Francophone fallback |
| KKiaPay | BJ CI SN TG | 3 — Light fallback |
| Hub2 | BJ BF CM CI GN ML NE SN TG | Cross-border XOF/XAF/USD |
| Flutterwave | NG GH ZA KE + 20 countries | Anglophone Africa |

**Gateway selection rule:** read `User.country` → CinetPay for francophone, Flutterwave for anglophone, Hub2 for cross-border.

### Key Source Layout

```
frontend/src/
├── main.tsx              ← Sentry init first
├── App.tsx               ← Sentry.ErrorBoundary wrapper
├── pages/                ← auth/, owner/, tenant/, admin/, marketplace/, messaging/
├── components/           ← UI primitives, layout, dashboard, shared, admin/ (ManagePlanModal)
├── hooks/                ← useAuth, useSocket, usePlan, usePwa, etc.
├── store/                ← Zustand: auth, ui, currency, notifications
├── services/             ← Axios API clients per feature
├── lib/                  ← utils, analytics init
├── locales/              ← i18n: fr/, en/
└── types/

backend/src/
├── instrument.ts         ← Sentry init — first import in index.ts
├── index.ts              ← Express + Socket.IO server entry
├── routes/               ← auth, properties, tenants, leases, payments, ...
├── controllers/          ← business logic per feature
├── middlewares/          ← auth, role, plan, validation, rateLimit, security
├── socket/               ← Socket.IO messaging handlers
├── lib/                  ← Prisma, Auth, Resend, Redis, Telegram, payment clients
├── emails/               ← React Email templates (11 templates)
├── schemas/              ← Zod validation schemas
└── types/
```

### API Routes

All routes are mounted under `/api/`:

| Prefix | Route file | Notes |
|--------|-----------|-------|
| `/api/auth` | `auth.routes.ts` | Supabase Auth endpoints |
| `/api/properties` | `properties.routes.ts` | Owner property CRUD |
| `/api/tenants` | `tenants.routes.ts` | Owner tenant management |
| `/api/leases` | `leases.routes.ts` | Lease creation + tracking |
| `/api/payments` | `payments.routes.ts` | Payment records |
| `/api/expenses` | `expenses.routes.ts` | Expense tracking |
| `/api/dashboard` | `dashboard.routes.ts` | Owner dashboard KPIs |
| `/api/tenant` | `tenant.routes.ts` | Tenant-space endpoints (separate from tenants CRUD) |
| `/api/portal` | `portal.routes.ts` | Public tenant portal (auth via `portalToken`) |
| `/api/marketplace` | `marketplace.routes.ts` | Public property listings |
| `/api/messages` | `messaging.routes.ts` | Conversations & messages |
| `/api/reports` | `reports.routes.ts` | Signalements |
| `/api/admin` | `admin.routes.ts` | Admin-only operations |
| `/api/upload` | `upload.routes.ts` | File uploads |
| `/api/gateway` | `gateway.routes.ts` | Payment gateway webhooks/init |
| `/api/notifications` | `notification.routes.ts` | Notifications |
| `/api/pdf` | `pdf.routes.ts` | PDF generation |
| `/api/cron` | `cron.routes.ts` | Cron job triggers |
| `/api/health` | inline in `app.ts` | Health check |

### Socket.IO Events

Authentication: `socket.handshake.auth.userId`. Each user auto-joins room `user:{userId}`.

| Event | Direction | Description |
|-------|-----------|-------------|
| `conversation:join` | client → server | Join a conversation room |
| `conversation:leave` | client → server | Leave a conversation room |
| `user:typing` | client → server → room | Typing indicator (`{ conversationId, isTyping }`) |
| `user:online` | server → all | User connected |
| `user:offline` | server → all | User disconnected |
| `message:new` | server → room | New message sent |
| `message:read` | server → room | Message read receipt |
| `notification:new` | server → user room | New notification |

### Database (Prisma / Supabase)

13 models: `User` (roles: TENANT/OWNER/ADMIN; plans: FREE/STARTER/PRO/BUSINESS), `Property`, `Tenant`, `Lease` (with `portalToken` for public tenant portal), `Payment` (statuses: PENDING/PAID/LATE/FAILED), `Expense`, `Conversation`, `ConversationParticipant`, `Message`, `Notification`, `Report`, `AuditLog`, `PlanHistory`.

15 enums: `Role`, `Plan`, `PlanSource`, `PlanChangeType`, `OwnerType`, `PropertyType`, `PropertyStatus`, `LeaseStatus`, `PaymentMethod`, `PaymentStatus`, `TenantRating`, `ExpenseType`, `ReportType`, `ReportStatus`, `NotificationType`.

### Roles & Plans

- Three user roles: OWNER, TENANT, ADMIN — each has separate dashboard and routes
- Plan limits enforced via `usePlan` hook (frontend) and plan middleware (backend)
- Trial system built into the User model

### Design Tokens

- Owner sidebar: `#1E3A5F` (blue)
- Tenant accent: `#F97316` (orange)
- Admin sidebar: `#1F2937` (gray)
- Fonts: Geist (headings), Plus Jakarta Sans (body)
- Mobile-first responsive: 320px → 4K

### Deployment (Vercel)

Three `vercel.json` files exist for flexible deployment:
- **Root `vercel.json`:** combined monorepo build — frontend output to `frontend/dist`, backend as serverless `api/index.js`; all `/api/*` rewrites to the function
- **`frontend/vercel.json`:** standalone SPA deployment with `/* → /index.html` rewrite
- **`backend/vercel.json`:** standalone API deployment with `/api/*` rewrite + cron jobs

Backend serverless entry: `backend/src/vercel-entry.ts` → compiled to `api/index.js` at repo root.

- **Git branches:** `main` (prod) → `dev` (staging) → `feature/*` / `hotfix/*`
- **Cron jobs:** payment reminders (`0 7 * * *`), trial expiry check (`0 8 * * *`)

### Required Environment Variables

**Backend (`roofly-api`):** `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `FROM_EMAIL`, `FRONTEND_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SENTRY_DSN`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and keys for each payment gateway (CINETPAY, FEDAPAY, KKIAPAY, HUB2, FLUTTERWAVE).

**Frontend:** `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `VITE_META_PIXEL_ID`.

> `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` sont **obligatoires** — `lib/supabase.ts` lance une erreur au démarrage si elles manquent, crashant toute l'app.

<!-- rtk-instructions v2 -->
# RTK (Rust Token Killer) - Token-Optimized Commands

## Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

**Important**: Even in command chains with `&&`, use `rtk`:
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

## RTK Commands by Workflow

### Build & Compile (80-90% savings)
```bash
rtk cargo build         # Cargo build output
rtk cargo check         # Cargo check output
rtk cargo clippy        # Clippy warnings grouped by file (80%)
rtk tsc                 # TypeScript errors grouped by file/code (83%)
rtk lint                # ESLint/Biome violations grouped (84%)
rtk prettier --check    # Files needing format only (70%)
rtk next build          # Next.js build with route metrics (87%)
```

### Test (90-99% savings)
```bash
rtk cargo test          # Cargo test failures only (90%)
rtk vitest run          # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk test <cmd>          # Generic test wrapper - failures only
```

### Git (59-80% savings)
```bash
rtk git status          # Compact status
rtk git log             # Compact log (works with all git flags)
rtk git diff            # Compact diff (80%)
rtk git show            # Compact show (80%)
rtk git add             # Ultra-compact confirmations (59%)
rtk git commit          # Ultra-compact confirmations (59%)
rtk git push            # Ultra-compact confirmations
rtk git pull            # Ultra-compact confirmations
rtk git branch          # Compact branch list
rtk git fetch           # Compact fetch
rtk git stash           # Compact stash
rtk git worktree        # Compact worktree
```

Note: Git passthrough works for ALL subcommands, even those not explicitly listed.

### GitHub (26-87% savings)
```bash
rtk gh pr view <num>    # Compact PR view (87%)
rtk gh pr checks        # Compact PR checks (79%)
rtk gh run list         # Compact workflow runs (82%)
rtk gh issue list       # Compact issue list (80%)
rtk gh api              # Compact API responses (26%)
```

### JavaScript/TypeScript Tooling (70-90% savings)
```bash
rtk pnpm list           # Compact dependency tree (70%)
rtk pnpm outdated       # Compact outdated packages (80%)
rtk pnpm install        # Compact install output (90%)
rtk npm run <script>    # Compact npm script output
rtk npx <cmd>           # Compact npx command output
rtk prisma              # Prisma without ASCII art (88%)
```

### Files & Search (60-75% savings)
```bash
rtk ls <path>           # Tree format, compact (65%)
rtk read <file>         # Code reading with filtering (60%)
rtk grep <pattern>      # Search grouped by file (75%)
rtk find <pattern>      # Find grouped by directory (70%)
```

### Analysis & Debug (70-90% savings)
```bash
rtk err <cmd>           # Filter errors only from any command
rtk log <file>          # Deduplicated logs with counts
rtk json <file>         # JSON structure without values
rtk deps                # Dependency overview
rtk env                 # Environment variables compact
rtk summary <cmd>       # Smart summary of command output
rtk diff                # Ultra-compact diffs
```

### Infrastructure (85% savings)
```bash
rtk docker ps           # Compact container list
rtk docker images       # Compact image list
rtk docker logs <c>     # Deduplicated logs
rtk kubectl get         # Compact resource list
rtk kubectl logs        # Deduplicated pod logs
```

### Network (65-70% savings)
```bash
rtk curl <url>          # Compact HTTP responses (70%)
rtk wget <url>          # Compact download output (65%)
```

### Meta Commands
```bash
rtk gain                # View token savings statistics
rtk gain --history      # View command history with savings
rtk discover            # Analyze Claude Code sessions for missed RTK usage
rtk proxy <cmd>         # Run command without filtering (for debugging)
rtk init                # Add RTK instructions to CLAUDE.md
rtk init --global       # Add RTK to ~/.claude/CLAUDE.md
```

## Token Savings Overview

| Category | Commands | Typical Savings |
|----------|----------|-----------------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | next, tsc, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Files | ls, read, grep, find | 60-75% |
| Infrastructure | docker, kubectl | 85% |
| Network | curl, wget | 65-70% |

Overall average: **60-90% token reduction** on common development operations.
<!-- /rtk-instructions -->