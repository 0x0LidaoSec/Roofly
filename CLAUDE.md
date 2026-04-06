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

## Architecture

### Tech Stack

**Frontend:**
- React 18 + TypeScript strict, React Router v6
- UI: shadcn/ui + TailwindCSS, GSAP animations
- State: Zustand (auth, UI, currency, notifications stores)
- Data fetching: TanStack Query v5 + Axios with auth interceptors
- Forms: react-hook-form + Zod
- Real-time: Socket.IO client
- i18n: i18next (FR default + EN)
- Analytics: Plausible (traffic), PostHog (product), Meta Pixel (ads)
- Monitoring: Sentry (`@sentry/react`) — **must init in `main.tsx` before anything else**

**Backend:**
- Node.js 24 + Express + TypeScript strict
- DB: Supabase (PostgreSQL) via Prisma ORM
- Auth: better-auth (email/password + Google OAuth)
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
├── components/           ← UI primitives, layout, dashboard, shared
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

- **Frontend:** static SPA with rewrite `/* → /index.html`
- **Backend:** Express serverless — source `backend/src/vercel-entry.ts`, compiled to `api/index.js` at repo root
- **Git branches:** `main` (prod) → `dev` (staging) → `feature/*` / `hotfix/*`
- **Cron jobs:** payment reminders (7am daily), trial expiry check (8am daily)

### Required Environment Variables

**Backend:** `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `FROM_EMAIL`, `FRONTEND_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SENTRY_DSN`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and keys for each payment gateway (CINETPAY, FEDAPAY, KKIAPAY, HUB2, FLUTTERWAVE).

**Frontend:** `VITE_API_URL`, `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `VITE_META_PIXEL_ID`.
