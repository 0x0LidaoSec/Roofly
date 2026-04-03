# CLAUDE.md — Roofly SaaS Immobilier v5.1 (Final)

> Ce fichier est lu automatiquement par Claude Code à chaque démarrage de session.
> Lis ce fichier en entier avant d'écrire la moindre ligne de code.
> Respecte l'ordre des phases. Ne passe à la suivante que si la précédente compile sans erreur.

---

## PROJET

**Roofly** — SaaS de gestion immobilière panafricain (propriétaires, locataires, agences).
**Monorepo :** `roofly/frontend/` (React 18 + Vite) + `roofly/backend/` (Express + Node.js 20)
**Déploiement :** Vercel — deux projets distincts dans le même dépôt GitHub.
**Domaine :** Namecheap → DNS pointé vers Vercel (voir section DÉPLOIEMENT).
**Langue du code :** commentaires en français, noms de variables/fonctions en anglais.

---

## STACK COMPLÈTE — NE PAS DÉVIER

### Frontend (`frontend/`)

| Rôle | Technologie |
|------|-------------|
| Framework | React 18 + Vite + TypeScript strict |
| Routing | React Router v6 |
| UI | shadcn/ui + TailwindCSS |
| Animations | GSAP (ScrollTrigger, stagger, compteurs) |
| State | Zustand (auth, UI, notifications, devise) |
| Data fetching | TanStack Query v5 (React Query) |
| HTTP | Axios + intercepteurs auth |
| Formulaires | react-hook-form + Zod |
| Messagerie temps réel | Socket.IO client |
| i18n | i18next + react-i18next (FR défaut + EN) |
| PDF | @react-pdf/renderer |
| PWA | vite-plugin-pwa + Workbox |
| Analytics — trafic | Plausible (script dans index.html, privacy-first) |
| Analytics — produit | PostHog (init dans analytics.ts, events custom) |
| Analytics — ads | Meta Pixel (script dans index.html) |
| Monitoring erreurs | Sentry (@sentry/react — ErrorBoundary + traces) |
| Tests | Vitest + React Testing Library |
| Déploiement | Vercel (SPA statique, rewrite /* → /index.html) |

### Backend (`backend/`)

| Rôle | Technologie |
|------|-------------|
| Runtime | Node.js 20 + Express + TypeScript strict |
| Base de données | Supabase (PostgreSQL + Storage + Realtime) |
| ORM | Prisma (connecté à Supabase via DATABASE_URL) |
| Auth | better-auth (email/password + Google OAuth) |
| Cache & rate-limit | Upstash Redis (@upstash/redis + @upstash/ratelimit) |
| WebSocket | Socket.IO |
| Emails | Resend + React Email (11 templates) |
| Validation | Zod (toutes les entrées API) |
| Bot notifications | node-telegram-bot-api |
| Monitoring erreurs | Sentry (@sentry/node — requestHandler + errorHandler) |
| Sécurité | helmet + cors + bcrypt |
| Tests | Jest + Supertest |
| Versioning | GitHub (main/dev/feature/*/hotfix/*) |
| Déploiement | Vercel (Express serverless via api/index.ts) |

### Paiements — Agrégateurs africains (PAS de Stripe)

| Agrégateur | Pays couverts | Priorité |
|-----------|--------------|----------|
| CinetPay | BJ BF CM CI GN ML NE SN TG | 1 — Afrique francophone |
| FedaPay | BJ BF CI GN ML NE SN TG | 2 — Fallback francophone |
| KKiaPay | BJ CI SN TG | 3 — Fallback léger |
| Hub2 | BJ BF CM CI GN ML NE SN TG | Paiements transfrontaliers XOF/XAF/USD |
| Flutterwave | NG GH ZA KE + 20 pays | Afrique anglophone |

**Règle de sélection :** lire `User.country` → CinetPay pour francophone, Flutterwave pour anglophone, Hub2 pour transfrontalier.

---

## STRUCTURE DOSSIERS — CRÉER EXACTEMENT CECI

```
roofly/
├── CLAUDE.md
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   └── icons/
│   │       ├── icon-192.png
│   │       └── icon-512.png
│   ├── src/
│   │   ├── main.tsx                       ← init Sentry avant tout
│   │   ├── App.tsx                        ← Sentry.ErrorBoundary wrapping
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── RegisterPage.tsx       ← stepper 3 étapes
│   │   │   │   ├── ForgotPasswordPage.tsx
│   │   │   │   ├── ResetPasswordPage.tsx
│   │   │   │   └── VerifyEmailPage.tsx
│   │   │   ├── owner/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── properties/
│   │   │   │   │   ├── PropertiesPage.tsx
│   │   │   │   │   ├── PropertyDetailPage.tsx
│   │   │   │   │   └── PropertyFormPage.tsx
│   │   │   │   ├── tenants/
│   │   │   │   │   ├── TenantsPage.tsx
│   │   │   │   │   ├── TenantDetailPage.tsx
│   │   │   │   │   └── TenantFormPage.tsx
│   │   │   │   ├── leases/
│   │   │   │   │   ├── LeasesPage.tsx
│   │   │   │   │   ├── LeaseDetailPage.tsx
│   │   │   │   │   └── LeaseFormPage.tsx
│   │   │   │   ├── payments/
│   │   │   │   │   ├── PaymentsPage.tsx
│   │   │   │   │   └── PaymentDetailPage.tsx
│   │   │   │   ├── expenses/
│   │   │   │   │   ├── ExpensesPage.tsx
│   │   │   │   │   └── ExpenseFormPage.tsx
│   │   │   │   ├── reports/
│   │   │   │   │   └── ReportsPage.tsx
│   │   │   │   └── settings/
│   │   │   │       ├── SettingsPage.tsx
│   │   │   │       └── BillingPage.tsx
│   │   │   ├── tenant/
│   │   │   │   ├── TenantDashboardPage.tsx
│   │   │   │   ├── TenantLeasePage.tsx
│   │   │   │   ├── TenantPaymentsPage.tsx
│   │   │   │   └── TenantSettingsPage.tsx
│   │   │   ├── marketplace/
│   │   │   │   ├── MarketplacePage.tsx
│   │   │   │   ├── PropertyListingPage.tsx
│   │   │   │   └── SearchPage.tsx
│   │   │   ├── messaging/
│   │   │   │   └── MessagingPage.tsx
│   │   │   ├── report/
│   │   │   │   └── ReportPage.tsx
│   │   │   ├── pricing/
│   │   │   │   └── PricingPage.tsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboardPage.tsx
│   │   │   │   ├── AdminUsersPage.tsx
│   │   │   │   ├── AdminUserDetailPage.tsx
│   │   │   │   ├── AdminPropertiesPage.tsx
│   │   │   │   ├── AdminPaymentsPage.tsx
│   │   │   │   ├── AdminReportsPage.tsx
│   │   │   │   ├── AdminSubscriptionsPage.tsx
│   │   │   │   └── AdminSettingsPage.tsx
│   │   │   └── portal/
│   │   │       └── TenantPortalPage.tsx
│   │   ├── components/
│   │   │   ├── ui/                        ← shadcn auto-généré, ne pas modifier
│   │   │   ├── layout/
│   │   │   │   ├── OwnerLayout.tsx        ← sidebar bleue #1E3A5F
│   │   │   │   ├── TenantLayout.tsx       ← sidebar orange #F97316
│   │   │   │   ├── AdminLayout.tsx        ← sidebar grise #1F2937
│   │   │   │   └── PublicLayout.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── KpiCard.tsx
│   │   │   │   ├── RevenueChart.tsx
│   │   │   │   ├── OccupancyChart.tsx
│   │   │   │   └── RecentPayments.tsx
│   │   │   ├── admin/
│   │   │   │   ├── PlanManagerModal.tsx
│   │   │   │   └── TrialBadge.tsx
│   │   │   ├── marketplace/
│   │   │   │   ├── PropertyListingCard.tsx
│   │   │   │   ├── SearchFilters.tsx
│   │   │   │   └── ContactOwnerButton.tsx
│   │   │   ├── messaging/
│   │   │   │   ├── ChatWindow.tsx
│   │   │   │   ├── ConversationList.tsx
│   │   │   │   └── MessageBubble.tsx
│   │   │   └── shared/
│   │   │       ├── ProtectedRoute.tsx
│   │   │       ├── EmptyState.tsx
│   │   │       ├── LanguageSwitcher.tsx
│   │   │       ├── CurrencySwitcher.tsx
│   │   │       ├── ConfirmDialog.tsx
│   │   │       ├── NotificationBell.tsx
│   │   │       ├── PlanBadge.tsx
│   │   │       └── PwaInstallBanner.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useGSAP.ts
│   │   │   ├── usePwaInstall.ts
│   │   │   ├── useSocket.ts
│   │   │   ├── usePlan.ts
│   │   │   ├── useProperties.ts
│   │   │   ├── useTenants.ts
│   │   │   ├── useLeases.ts
│   │   │   ├── usePayments.ts
│   │   │   ├── useExpenses.ts
│   │   │   └── useMessages.ts
│   │   ├── store/
│   │   │   ├── authStore.ts
│   │   │   ├── uiStore.ts
│   │   │   ├── currencyStore.ts
│   │   │   └── notificationStore.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── admin.service.ts
│   │   │   ├── properties.service.ts
│   │   │   ├── tenants.service.ts
│   │   │   ├── leases.service.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── expenses.service.ts
│   │   │   ├── marketplace.service.ts
│   │   │   ├── messaging.service.ts
│   │   │   ├── reports.service.ts
│   │   │   ├── payment-gateway.service.ts
│   │   │   └── currency.service.ts
│   │   ├── lib/
│   │   │   ├── utils.ts
│   │   │   └── analytics.ts              ← PostHog + Meta Pixel init
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── locales/
│   │   │   ├── fr/translation.json
│   │   │   └── en/translation.json
│   │   └── i18n.ts
│   ├── index.html                         ← Plausible + Meta Pixel scripts ici
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── vercel.json
│   └── .env
│
└── backend/
    ├── src/
    │   ├── instrument.ts                  ← Sentry init — importer EN PREMIER dans index.ts
    │   ├── index.ts                       ← Express + Socket.IO
    │   ├── routes/
    │   │   ├── auth.routes.ts
    │   │   ├── properties.routes.ts
    │   │   ├── tenants.routes.ts
    │   │   ├── leases.routes.ts
    │   │   ├── payments.routes.ts
    │   │   ├── expenses.routes.ts
    │   │   ├── marketplace.routes.ts
    │   │   ├── messaging.routes.ts
    │   │   ├── reports.routes.ts
    │   │   ├── upload.routes.ts
    │   │   ├── payment-gateway.routes.ts
    │   │   ├── admin.routes.ts
    │   │   ├── portal.routes.ts
    │   │   └── cron.routes.ts
    │   ├── controllers/
    │   │   ├── properties.controller.ts
    │   │   ├── tenants.controller.ts
    │   │   ├── leases.controller.ts
    │   │   ├── payments.controller.ts
    │   │   ├── expenses.controller.ts
    │   │   ├── marketplace.controller.ts
    │   │   ├── messaging.controller.ts
    │   │   ├── reports.controller.ts
    │   │   ├── payment-gateway.controller.ts
    │   │   └── admin.controller.ts
    │   ├── middlewares/
    │   │   ├── auth.middleware.ts
    │   │   ├── role.middleware.ts
    │   │   ├── plan.middleware.ts
    │   │   ├── validate.middleware.ts
    │   │   ├── cors.middleware.ts
    │   │   ├── rateLimiter.middleware.ts  ← utilise @upstash/ratelimit
    │   │   └── security.middleware.ts
    │   ├── socket/
    │   │   ├── socket.server.ts
    │   │   └── messaging.socket.ts
    │   ├── lib/
    │   │   ├── prisma.ts
    │   │   ├── auth.ts
    │   │   ├── resend.ts
    │   │   ├── supabase.ts
    │   │   ├── redis.ts                   ← client Upstash Redis
    │   │   ├── telegram.ts
    │   │   ├── plans.ts
    │   │   ├── cinetpay.ts
    │   │   ├── fedapay.ts
    │   │   ├── kkiapay.ts
    │   │   ├── hub2.ts
    │   │   └── flutterwave.ts
    │   ├── emails/
    │   │   ├── WelcomeEmail.tsx
    │   │   ├── VerifyEmailEmail.tsx
    │   │   ├── ResetPasswordEmail.tsx
    │   │   ├── PaymentReminderEmail.tsx
    │   │   ├── PaymentOverdueEmail.tsx
    │   │   ├── PaymentReceivedEmail.tsx
    │   │   ├── ContractCreatedEmail.tsx
    │   │   ├── NewMessageEmail.tsx
    │   │   ├── ReportReceivedEmail.tsx
    │   │   ├── TrialActivatedEmail.tsx
    │   │   └── TrialExpiringEmail.tsx
    │   ├── schemas/
    │   │   ├── auth.schema.ts
    │   │   ├── property.schema.ts
    │   │   ├── tenant.schema.ts
    │   │   ├── lease.schema.ts
    │   │   ├── payment.schema.ts
    │   │   ├── expense.schema.ts
    │   │   ├── message.schema.ts
    │   │   ├── report.schema.ts
    │   │   └── admin.schema.ts
    │   └── types/
    │       └── index.ts
    ├── prisma/
    │   └── schema.prisma
    ├── tests/
    │   ├── auth.test.ts
    │   ├── properties.test.ts
    │   ├── payments.test.ts
    │   ├── messaging.test.ts
    │   ├── admin.test.ts
    │   └── telegram.test.ts
    ├── tsconfig.json
    ├── jest.config.ts
    ├── vercel.json
    └── .env
```

---

## SCHÉMA PRISMA COMPLET

Colle dans `backend/prisma/schema.prisma` :

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id                       String                    @id @default(cuid())
  email                    String                    @unique
  firstName                String
  lastName                 String
  phone                    String
  country                  String
  avatarUrl                String?
  role                     Role
  plan                     Plan                      @default(FREE)
  planSource               PlanSource                @default(SELF_PAID)
  trialPlan                Plan?
  trialStartedAt           DateTime?
  trialEndsAt              DateTime?
  trialUsedPlans           String[]
  emailVerified            Boolean                   @default(false)
  isActive                 Boolean                   @default(true)
  currency                 String                    @default("XOF")
  ownerType                OwnerType?
  paymentGatewayCustomerId String?
  properties               Property[]
  tenants                  Tenant[]
  leases                   Lease[]
  sentMessages             Message[]                 @relation("SentMessages")
  receivedMessages         Message[]                 @relation("ReceivedMessages")
  conversations            ConversationParticipant[]
  reports                  Report[]                  @relation("ReporterReports")
  targetReports            Report[]                  @relation("TargetReports")
  planHistory              PlanHistory[]
  auditLogs                AuditLog[]                @relation("ActorLogs")
  createdAt                DateTime                  @default(now())
  updatedAt                DateTime                  @updatedAt
}

model PlanHistory {
  id           String         @id @default(cuid())
  userId       String
  user         User           @relation(fields: [userId], references: [id])
  previousPlan Plan
  newPlan      Plan
  changeType   PlanChangeType
  adminId      String?
  trialDays    Int?
  note         String?
  createdAt    DateTime       @default(now())
}

model Property {
  id          String         @id @default(cuid())
  name        String
  type        PropertyType
  address     String
  city        String
  country     String
  currency    String         @default("XOF")
  rentAmount  Float
  status      PropertyStatus @default(AVAILABLE)
  surface     Float?
  rooms       Int?
  bathrooms   Int?
  description String?
  photos      String[]
  amenities   String[]
  isPublished Boolean        @default(false)
  publishedAt DateTime?
  ownerId     String
  owner       User           @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  leases      Lease[]
  expenses    Expense[]
  reports     Report[]
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}

model Tenant {
  id        String       @id @default(cuid())
  firstName String
  lastName  String
  phone     String       @unique
  email     String?
  idType    String?
  idNumber  String?
  idDocUrl  String?
  rating    TenantRating @default(UNRATED)
  userId    String?
  ownerId   String
  owner     User         @relation(fields: [ownerId], references: [id])
  notes     String?
  leases    Lease[]
  payments  Payment[]
  createdAt DateTime     @default(now())
}

model Lease {
  id          String      @id @default(cuid())
  propertyId  String
  property    Property    @relation(fields: [propertyId], references: [id])
  tenantId    String
  tenant      Tenant      @relation(fields: [tenantId], references: [id])
  ownerId     String
  owner       User        @relation(fields: [ownerId], references: [id])
  startDate   DateTime
  endDate     DateTime?
  rentAmount  Float
  currency    String      @default("XOF")
  deposit     Float       @default(0)
  paymentDay  Int         @default(1)
  status      LeaseStatus @default(ACTIVE)
  contractUrl String?
  portalToken String?     @unique
  payments    Payment[]
  createdAt   DateTime    @default(now())
}

model Payment {
  id                   String         @id @default(cuid())
  amount               Float
  currency             String         @default("XOF")
  month                String
  dueDate              DateTime
  paidAt               DateTime?
  method               PaymentMethod?
  gatewayTransactionId String?
  status               PaymentStatus  @default(PENDING)
  receiptUrl           String?
  leaseId              String
  lease                Lease          @relation(fields: [leaseId], references: [id])
  tenantId             String
  tenant               Tenant         @relation(fields: [tenantId], references: [id])
  createdAt            DateTime       @default(now())
}

model Expense {
  id          String      @id @default(cuid())
  type        ExpenseType
  amount      Float
  currency    String      @default("XOF")
  date        DateTime
  description String?
  invoiceUrl  String?
  propertyId  String
  property    Property    @relation(fields: [propertyId], references: [id])
  createdAt   DateTime    @default(now())
}

model Conversation {
  id            String                    @id @default(cuid())
  propertyId    String?
  lastMessageAt DateTime?
  participants  ConversationParticipant[]
  messages      Message[]
  createdAt     DateTime                  @default(now())
}

model ConversationParticipant {
  userId         String
  conversationId String
  user           User         @relation(fields: [userId], references: [id])
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  @@id([userId, conversationId])
}

model Message {
  id             String       @id @default(cuid())
  content        String
  senderId       String
  sender         User         @relation("SentMessages", fields: [senderId], references: [id])
  receiverId     String
  receiver       User         @relation("ReceivedMessages", fields: [receiverId], references: [id])
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  isRead         Boolean      @default(false)
  attachmentUrl  String?
  createdAt      DateTime     @default(now())
}

model Notification {
  id        String           @id @default(cuid())
  type      NotificationType
  channel   String
  userId    String
  isRead    Boolean          @default(false)
  payload   Json?
  sentAt    DateTime?
  createdAt DateTime         @default(now())
}

model Report {
  id               String       @id @default(cuid())
  type             ReportType
  description      String
  reporterId       String
  reporter         User         @relation("ReporterReports", fields: [reporterId], references: [id])
  targetUserId     String?
  targetUser       User?        @relation("TargetReports", fields: [targetUserId], references: [id])
  targetPropertyId String?
  targetProperty   Property?    @relation(fields: [targetPropertyId], references: [id])
  status           ReportStatus @default(PENDING)
  adminNote        String?
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt
}

model AuditLog {
  id         String   @id @default(cuid())
  action     String
  actorId    String
  actor      User     @relation("ActorLogs", fields: [actorId], references: [id])
  targetId   String
  targetType String
  metadata   Json?
  createdAt  DateTime @default(now())
}

enum Role           { TENANT OWNER ADMIN }
enum Plan           { FREE STARTER PRO BUSINESS }
enum PlanSource     { SELF_PAID ADMIN_GRANTED TRIAL }
enum PlanChangeType { UPGRADED DOWNGRADED TRIAL_STARTED TRIAL_ENDED ADMIN_GRANTED ADMIN_REVOKED }
enum OwnerType      { INDIVIDUAL AGENCY }
enum PropertyType   { HOUSE APARTMENT COMMERCIAL LAND STUDIO VILLA }
enum PropertyStatus { AVAILABLE RENTED MAINTENANCE }
enum LeaseStatus    { ACTIVE EXPIRED TERMINATED }
enum PaymentMethod  { CASH MOBILE_MONEY BANK_TRANSFER CINETPAY FEDAPAY KKIAPAY HUB2 FLUTTERWAVE }
enum PaymentStatus  { PENDING PAID LATE FAILED }
enum TenantRating   { UNRATED GOOD AVERAGE BAD }
enum ExpenseType    { REPAIRS TAXES INSURANCE MANAGEMENT OTHER }
enum ReportType     { SCAM FAKE_LISTING HARASSMENT PAYMENT_DISPUTE OTHER }
enum ReportStatus   { PENDING REVIEWED RESOLVED DISMISSED }
enum NotificationType {
  REMINDER_3 OVERDUE_1 OVERDUE_7
  NEW_MESSAGE PAYMENT_RECEIVED REPORT_SUBMITTED
  TRIAL_STARTED TRIAL_ENDING TRIAL_EXPIRED
}
```

---

## PLANS & LIMITES

Créer `backend/src/lib/plans.ts` :

```typescript
export const PLAN_LIMITS = {
  FREE: {
    maxProperties: 2,
    maxCollaborators: 1,
    csvExport: false,
    pdfReports: false,
    advancedAnalytics: false,
    marketplacePromotion: false,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: false,
    price: { monthly: 0, originalMonthly: 0, currency: 'XOF' },
  },
  STARTER: {
    maxProperties: 10,
    maxCollaborators: 1,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: false,
    marketplacePromotion: true,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: true,
    trialDays: 7,
    price: { monthly: 15000, originalMonthly: 25000, currency: 'XOF' },
  },
  PRO: {
    maxProperties: 30,
    maxCollaborators: 2,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: true,
    marketplacePromotion: true,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: true,
    trialDays: 7,
    price: { monthly: 25000, originalMonthly: 42000, currency: 'XOF' },
  },
  BUSINESS: {
    maxProperties: Infinity,
    maxCollaborators: Infinity,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: true,
    marketplacePromotion: true,
    featuredAgency: true,
    apiAccess: true,
    customDomain: true,
    trialAvailable: false,
    price: { monthly: 45000, originalMonthly: 75000, currency: 'XOF' },
  },
} as const

export type PlanKey = keyof typeof PLAN_LIMITS

export function getEffectivePlan(user: {
  plan: PlanKey
  trialPlan: PlanKey | null
  trialEndsAt: Date | null
}): PlanKey {
  if (user.trialPlan && user.trialEndsAt && new Date(user.trialEndsAt) > new Date()) {
    return user.trialPlan
  }
  return user.plan
}
```

---

## VARIABLES D'ENVIRONNEMENT

### `frontend/.env`
```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_POSTHOG_KEY=
VITE_META_PIXEL_ID=
VITE_SENTRY_DSN=
VITE_APP_URL=http://localhost:5173
```

### `frontend/.env.production`
```env
VITE_API_URL=https://api.roofly.com
VITE_APP_URL=https://roofly.com
```

### `backend/.env`
```env
NODE_ENV=development
PORT=3001

# Supabase (base de données)
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=

# better-auth (authentification)
BETTER_AUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Resend (emails)
RESEND_API_KEY=

# Upstash Redis (cache + rate-limiting)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Sentry (monitoring erreurs)
SENTRY_DSN=

# Bot Telegram (notifications admin)
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

# Agrégateurs de paiement
CINETPAY_API_KEY=
CINETPAY_SITE_ID=
FEDAPAY_SECRET_KEY=
KKIAPAY_PUBLIC_KEY=
KKIAPAY_PRIVATE_KEY=
HUB2_USERNAME=
HUB2_PASSWORD=
FLUTTERWAVE_SECRET_KEY=
FLUTTERWAVE_PUBLIC_KEY=

# Cron (sécurisation des endpoints)
CRON_SECRET=

# Taux de change
EXCHANGE_RATE_API_KEY=

# URLs
FRONTEND_URL=http://localhost:5173
```

---

## SENTRY — CONFIGURATION

### Backend (`backend/src/instrument.ts`) — importer AVANT tout autre module dans index.ts

```typescript
import * as Sentry from '@sentry/node'
import { nodeProfilingIntegration } from '@sentry/profiling-node'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  integrations: [nodeProfilingIntegration()],
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
  profilesSampleRate: 1.0,
})
```

Dans `backend/src/index.ts` :
- `import './instrument'` — PREMIÈRE ligne absolument
- `app.use(Sentry.Handlers.requestHandler())` — AVANT toutes les routes
- `app.use(Sentry.Handlers.errorHandler())` — APRÈS toutes les routes, AVANT les error handlers custom

### Frontend (`frontend/src/main.tsx`) — init avant ReactDOM.render

```typescript
import * as Sentry from '@sentry/react'
import { reactRouterV6BrowserTracingIntegration } from '@sentry/react'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  integrations: [
    reactRouterV6BrowserTracingIntegration({ useEffect, useLocation, useNavigationType, createRoutesFromChildren, matchRoutes }),
    Sentry.replayIntegration(),
  ],
  tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
})
```

Dans `frontend/src/App.tsx` : wrapper le composant root avec `<Sentry.ErrorBoundary fallback={<ErrorFallback />}>`.

Packages frontend : `@sentry/react`
Packages backend : `@sentry/node` + `@sentry/profiling-node`

---

## UPSTASH REDIS — CONFIGURATION

Créer `backend/src/lib/redis.ts` :

```typescript
import { Redis } from '@upstash/redis'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})
```

**Usages dans Roofly :**

1. **Rate-limiting API** dans `rateLimiter.middleware.ts` — remplace express-rate-limit en mémoire (qui ne persiste pas entre fonctions serverless Vercel) :
```typescript
import { Ratelimit } from '@upstash/ratelimit'
import { redis } from '../lib/redis'

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, '15 m'), // 100 req par 15 min par IP
})

// Sur /api/auth/login : limiter à 10 tentatives par 15 min
const loginRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '15 m'),
})
```

2. **Cache des taux de change** dans `currency.service.ts` — éviter d'appeler fixer.io à chaque requête :
```typescript
const cached = await redis.get(`exchange_rates:${baseCurrency}`)
if (cached) return JSON.parse(cached as string)
// sinon appeler l'API et stocker 1h
await redis.set(`exchange_rates:${baseCurrency}`, JSON.stringify(rates), { ex: 3600 })
```

3. **Cache résultats marketplace** — résultats de recherche fréquents mis en cache 5 minutes.

Packages : `@upstash/redis` + `@upstash/ratelimit`

---

## ANALYTICS — CONFIGURATION

### Plausible (dans `frontend/index.html`, dans `<head>`)
```html
<script defer data-domain="roofly.com" src="https://plausible.io/js/script.js"></script>
```
Pas de configuration supplémentaire. Tracking automatique des pages vues. Privacy-first, pas de cookies.

### PostHog (dans `frontend/src/lib/analytics.ts`)
```typescript
import posthog from 'posthog-js'

export function initPosthog() {
  if (typeof window === 'undefined') return
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: 'https://app.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
  })
}

// Events clés à tracker dans les controllers/services :
// posthog.capture('property_created', { type, city, country })
// posthog.capture('payment_recorded', { method, amount, currency })
// posthog.capture('subscription_upgraded', { plan, gateway })
// posthog.capture('report_submitted', { type })
// posthog.capture('message_sent', { conversationId })
```

Appeler `initPosthog()` dans `frontend/src/main.tsx` après Sentry.

### Meta Pixel (dans `frontend/index.html`, dans `<head>`)
```html
<script id="meta-pixel">
  !function(f,b,e,v,n,t,s){...code officiel Meta Pixel...}
  fbq('init', 'VITE_META_PIXEL_ID_valeur');
  fbq('track', 'PageView');
</script>
```
Events à déclencher : `fbq('track', 'CompleteRegistration')` après inscription, `fbq('track', 'Subscribe', { value: montant, currency: 'XOF' })` après paiement confirmé.

---

## UPSTASH REDIS — CONFIGURATION

Client dans `backend/src/lib/redis.ts`, usages : rate-limiting serverless, cache taux de change, cache marketplace.
Packages : `@upstash/redis` + `@upstash/ratelimit`

---

## RÈGLES DE CODE — TOUJOURS RESPECTER

1. **TypeScript strict** — `"strict": true` dans les deux `tsconfig.json`. Zéro `any`.
2. **Validation Zod** — sur chaque body de requête backend + chaque formulaire frontend (react-hook-form).
3. **Auth avant tout** — `auth.middleware.ts` sur chaque route protégée.
4. **Rôle vérifié** — `role.middleware.ts` après auth. TENANT ne peut pas appeler les routes OWNER.
5. **Plan vérifié** — `plan.middleware.ts` appelle `getEffectivePlan(user)`. Retourner 403 avec message "Passez au plan X" si limite dépassée.
6. **Sentry silencieux** — ne jamais laisser Sentry bloquer une réponse. Utiliser try/catch autour des captures manuelles.
7. **Telegram silencieux** — `sendTelegramNotification()` toujours dans try/catch sans throw.
8. **Pas de console.log** en production — `if (process.env.NODE_ENV !== 'production') console.log(...)`.
9. **Montants en XOF** en base. Convertir à l'affichage via `currency.service.ts` + cache Upstash.
10. **Dates en UTC** en base. Afficher en timezone `Africa/Lome` (UTC+1) côté frontend.
11. **CORS strict** — backend accepte uniquement `FRONTEND_URL`.
12. **Audit log** — créer `AuditLog` pour : changement rôle, plan, trial, blocage compte, dépublication bien.
13. **Responsive** — mobile-first, tester de 320px à 4K. Android + iOS + tablette + desktop.
14. **Rate-limiting Upstash** — 100 req/15min global, 10 tentatives/15min sur `/auth/login`.

---

## ENDPOINTS API — RÉFÉRENCE COMPLÈTE

Préfixe global : `/api`

### AUTH
| Méthode | Route | Auth requis | Description |
|---------|-------|-------------|-------------|
| POST | `/auth/register` | Non | Inscription + email vérification + Telegram |
| POST | `/auth/login` | Non | Connexion (rate-limit 10/15min) |
| POST | `/auth/logout` | Oui | Déconnexion |
| POST | `/auth/forgot-password` | Non | Email reset MDP |
| POST | `/auth/reset-password` | Non | Reset avec token (1h) |
| GET | `/auth/verify-email/:token` | Non | Activation compte + Telegram |
| GET | `/auth/me` | Oui | Profil connecté |

### PROPERTIES (OWNER)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/properties` | Liste biens de l'utilisateur |
| POST | `/properties` | Créer — vérifie limite plan via plan.middleware |
| GET | `/properties/:id` | Détail |
| PUT | `/properties/:id` | Modifier |
| DELETE | `/properties/:id` | Supprimer |
| PUT | `/properties/:id/publish` | Publier sur marketplace |

### TENANTS (OWNER)
CRUD complet : `GET /tenants`, `POST /tenants`, `GET /tenants/:id`, `PUT /tenants/:id`, `DELETE /tenants/:id`

### LEASES (OWNER)
CRUD complet : `GET /leases`, `POST /leases`, `GET /leases/:id`, `PUT /leases/:id`, `DELETE /leases/:id`

### PAYMENTS
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/payments` | OWNER | Liste paiements |
| POST | `/payments` | OWNER | Enregistrer paiement reçu |
| GET | `/payments/:id` | OWNER | Détail |
| PUT | `/payments/:id` | OWNER | Modifier statut |
| GET | `/tenant/payments` | TENANT | Mes paiements |

### EXPENSES (OWNER)
`GET /expenses`, `POST /expenses`, `DELETE /expenses/:id`

### MARKETPLACE (Public)
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/marketplace/listings` | Non | Biens publiés — filtres : pays, ville, type, prix, pièces |
| GET | `/marketplace/listings/:id` | Non | Détail bien |
| POST | `/marketplace/contact/:propertyId` | Oui | Contacter propriétaire → crée conversation |

### MESSAGING (Auth requis)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/messages/conversations` | Mes conversations |
| GET | `/messages/conversations/:id/messages` | Messages d'une conversation |
| POST | `/messages/conversations/:id/messages` | Envoyer message |
| PUT | `/messages/:id/read` | Marquer comme lu |

### REPORTS (Auth requis)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/reports` | Créer signalement + email confirmation + Telegram |
| GET | `/reports` | Mes propres signalements |

### PAYMENT GATEWAY
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/payment-gateway/initiate` | Démarrer paiement (sélection auto agrégateur) |
| POST | `/payment-gateway/webhook/cinetpay` | Callback + Telegram si abonnement |
| POST | `/payment-gateway/webhook/fedapay` | Callback + Telegram si abonnement |
| POST | `/payment-gateway/webhook/kkiapay` | Callback + Telegram si abonnement |
| POST | `/payment-gateway/webhook/hub2` | Callback + Telegram si abonnement |
| POST | `/payment-gateway/webhook/flutterwave` | Callback + Telegram si abonnement |

### ADMIN (ADMIN uniquement)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/admin/stats` | KPIs globaux plateforme |
| GET | `/admin/users` | Tous les utilisateurs (filtres, pagination) |
| GET | `/admin/users/:id` | Fiche utilisateur complète |
| PUT | `/admin/users/:id/role` | Changer rôle + AuditLog |
| PUT | `/admin/users/:id/block` | Bloquer/débloquer + Telegram + AuditLog |
| PUT | `/admin/users/:id/plan` | Attribuer plan direct + AuditLog |
| POST | `/admin/users/:id/trial` | Activer trial (plan + jours + note) + email + Telegram + AuditLog |
| DELETE | `/admin/users/:id/trial` | Révoquer trial + AuditLog |
| GET | `/admin/users/:id/plan-history` | Historique changements de plan |
| GET | `/admin/properties` | Tous les biens |
| PUT | `/admin/properties/:id/unpublish` | Dépublier + AuditLog |
| GET | `/admin/reports` | Tous les signalements |
| PUT | `/admin/reports/:id/status` | Traiter signalement |
| GET | `/admin/payments` | Tous les paiements |
| GET | `/admin/subscriptions` | Abonnements actifs |

### CRON (header Authorization: Bearer CRON_SECRET requis)
| Méthode | Route | Schedule | Description |
|---------|-------|----------|-------------|
| GET | `/cron/payment-reminders` | 0 7 * * * | Relances loyers |
| GET | `/cron/trial-expiry-check` | 0 8 * * * | Expire trials + Telegram + emails |

### PORTAL (Public)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/portal/:token` | Données locataire par token unique |

---

## TELEGRAM — FORMAT DES MESSAGES

Fichier : `backend/src/lib/telegram.ts`
Fonction exportée : `sendTelegramNotification(message: string): Promise<void>`
En développement (`NODE_ENV !== 'production'`) : `console.log('[TELEGRAM]', message)` uniquement, pas d'envoi.
Toujours dans try/catch — ne jamais propager l'erreur.

```
// 1. Nouvelle inscription
🆕 *Nouvelle inscription*
👤 {firstName} {lastName}
📧 {email}
📱 {phone}
🌍 Pays : {country}
🎭 Profil : {role} ({ownerType si OWNER})
📅 Le {date} à {time}

// 2. Nouveau signalement
🚨 *Nouveau signalement*
📌 Type : {type}
👤 Signalé par : {reporterName} ({reporterRole})
🎯 Cible : {targetName}
📝 "{description.slice(0, 50)}..."
📅 Le {date} à {time}
🔗 {FRONTEND_URL}/admin/reports/{id}

// 3. Nouvel abonnement
💳 *Nouvel abonnement*
👤 {firstName} {lastName}
📧 {email}
🎯 Plan : {plan}
💰 Montant : {amount} {currency}
💳 Via : {gateway}
📅 Le {date} à {time}

// 4. Trial activé par admin
🎁 *Trial activé par admin*
👤 Utilisateur : {firstName} {lastName}
🎯 Plan trial : {trialPlan}
⏱ Durée : {days} jours
📅 Expire le : {trialEndsAt}
👨‍💼 Admin : {adminName}
📝 Note : "{note}"

// 5. Trial expiré
⏰ *Trial expiré*
👤 {firstName} {lastName}
🎯 Plan expiré : {trialPlan}
📅 Expiré le : {trialEndsAt}
↩️ Retour sur plan : {plan}

// 6. Compte bloqué
🔴 *Compte bloqué*
👤 {firstName} {lastName}
📧 {email}
👨‍💼 Bloqué par : {adminName}
📅 Le {date} à {time}
```

---

## PAGE D'INSCRIPTION — STEPPER 3 ÉTAPES

Composant : `frontend/src/pages/auth/RegisterPage.tsx`
Stepper horizontal visible en permanence en haut : ① → ② → ③

**Étape 1 — Choix profil (obligatoire, bloque l'étape 2)**
- 2 cartes cliquables côte à côte (desktop) / empilées (mobile)
- Carte OWNER : fond bleu `#1E3A5F` — icône maison — liste fonctionnalités — plans FREE/STARTER/PRO/BUSINESS
- Carte TENANT : fond orange `#F97316` — icône clé — liste fonctionnalités — toujours gratuit
- Sélection → bordure 3px + coche GSAP fadeIn + autre carte opacité 0.5
- Bouton "Continuer →" sticky footer — grisé et non cliquable tant que rien n'est sélectionné

**Étape 2 — Formulaire adapté au profil**
- Bannière non modifiable rappelant le profil choisi + lien "Changer de profil"
- Champs communs : Prénom, Nom, Email, MDP (indicateur force), Confirmation MDP, Téléphone (préfixe auto selon pays), Pays
- Champ OWNER uniquement : radio "Particulier" / "Agence immobilière"
- Checkbox CGU obligatoire
- Bouton couleur selon rôle : bleu pour OWNER, orange pour TENANT

**Étape 3 — Confirmation email**
- Icône email GSAP bounce
- Email partiellement masqué
- Bouton "Renvoyer le lien" avec cooldown 60s visible

**Après vérification email :**
- OWNER → `/dashboard`
- TENANT → `/tenant/dashboard`
- Toast "Bienvenue, {firstName} ! 🎉"
- Blocage connexion si email non vérifié → message d'erreur spécifique

---

## PAGE PRICING `/pricing`

Route publique, accessible sans connexion.

| Plan | Prix mensuel | Prix barré | Biens | CTA |
|------|-------------|------------|-------|-----|
| FREE | Gratuit | — | 2 | "Démarrer gratuitement" (outline) |
| STARTER | 15 000 XOF | 25 000 XOF | 10 | "Essai gratuit 7 jours" (rempli) |
| PRO ⭐ | 25 000 XOF | 42 000 XOF | 30 | "Essai gratuit 7 jours" (rempli, plus grand) |
| BUSINESS | 45 000 XOF | 75 000 XOF | ∞ | "Contacter l'équipe" (outline) |

- Carte PRO : badge "⭐ Le plus populaire" + badge "-40%" + carte plus grande + bordure colorée
- Carte BUSINESS : badge "-40%"
- Toggle Mensuel/Annuel (annuel = 10× mensuel, badge "Économisez 2 mois")
- Afficher prix dans la devise de l'utilisateur via `currency.service.ts`
- GSAP : stagger des cartes au scroll, pulse subtil PRO, animation barre barrée prix

---

## GESTION TRIAL ADMIN

**Middleware `plan.middleware.ts` :**
```
1. Récupérer user depuis session
2. Si trialPlan ET trialEndsAt > now() → plan effectif = trialPlan
3. Sinon → plan effectif = user.plan
4. Vérifier PLAN_LIMITS[planEffectif] pour l'action demandée
5. Si non autorisé → 403 { error: "Passez au plan X pour accéder à cette fonctionnalité" }
```

**Activer trial (POST /admin/users/:id/trial) :**
```
1. Vérifier que le plan n'est pas dans trialUsedPlans (sauf si admin force + note)
2. Vérifier qu'aucun abonnement payant actif
3. Mettre à jour : trialPlan, trialStartedAt, trialEndsAt, planSource = TRIAL
4. Ajouter plan à trialUsedPlans
5. Créer PlanHistory (TRIAL_STARTED, adminId, trialDays, note)
6. Créer AuditLog
7. Envoyer TrialActivatedEmail
8. Envoyer Telegram
```

**Cron trial-expiry-check :**
```
1. Trouver users : trialEndsAt < now() ET trialPlan IS NOT NULL
2. Pour chaque user :
   - trialPlan = null, trialStartedAt = null, trialEndsAt = null
   - plan = FREE (si pas d'abonnement payant)
   - Créer PlanHistory (TRIAL_ENDED)
   - Notification in-app TRIAL_EXPIRED
   - Email TrialExpiringEmail
   - Telegram
3. Trouver users : trialEndsAt ENTRE now() ET now()+2j → email rappel J-2
```

**Badge trial frontend :**
- `TrialBadge.tsx` → "🎁 Trial PRO · {N} jours restants" en orange
- Affiché dans header, sidebar, page `/settings/billing`
- `usePlan()` calcule `getEffectivePlan(user)`, `daysLeft`, `isTrialActive`

---

## RÔLES & ACCÈS

| Action | TENANT | OWNER | ADMIN |
|--------|--------|-------|-------|
| Dashboard locataire | ✅ | ❌ | ✅ |
| Dashboard propriétaire | ❌ | ✅ | ✅ |
| CRUD biens | ❌ | ✅ (limité par plan) | ✅ |
| CRUD locataires | ❌ | ✅ | ✅ |
| Créer/modifier contrats | ❌ | ✅ | ✅ |
| Voir son contrat | ✅ | N/A | ✅ |
| Payer un loyer | ✅ | N/A | N/A |
| Enregistrer paiement reçu | ❌ | ✅ | ✅ |
| Charges / dépenses | ❌ | ✅ | ✅ |
| Rapports / exports | ❌ | ✅ (selon plan) | ✅ |
| Marketplace (voir) | ✅ | ✅ | ✅ |
| Marketplace (publier) | ❌ | ✅ | ✅ |
| Messagerie | ✅ | ✅ | ✅ |
| Signaler | ✅ | ✅ | ✅ |
| Panel admin | ❌ | ❌ | ✅ |
| Gérer plans/trials | ❌ | ❌ | ✅ |

---

## PWA

**`frontend/public/manifest.json` :**
```json
{
  "name": "Roofly",
  "short_name": "Roofly",
  "description": "Gestion immobilière en Afrique",
  "theme_color": "#1E3A5F",
  "background_color": "#ffffff",
  "display": "standalone",
  "start_url": "/",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

**`PwaInstallBanner.tsx` :**
- Écouter `beforeinstallprompt` → stocker l'event
- Si event capturé + user connecté + pas de `pwa_install_dismissed` en localStorage → afficher bannière
- iOS (`/iPhone|iPad/.test(navigator.userAgent)`) → instructions manuelles (Partager → Ajouter à l'écran)
- Bouton "Installer" → `event.prompt()`
- Bouton "Plus tard" → `localStorage.setItem('pwa_install_dismissed', 'true')`

---

## SOCKET.IO — MESSAGERIE TEMPS RÉEL

**Backend `socket.server.ts` :**
- À la connexion : rejoindre room `user:{userId}`
- À l'entrée dans une conversation : rejoindre room `conversation:{conversationId}`
- Événements émis : `message:new`, `message:read`, `user:typing`, `user:online`, `user:offline`

**Frontend `useSocket.ts` :**
- Se connecter avec le token de session
- Écouter `message:new` → invalider TanStack Query + incrémenter badge non lus dans `notificationStore`

---

## DESIGN SYSTEM

```
Couleurs :
  OWNER (sidebar/header)  → Bleu     #1E3A5F
  TENANT (sidebar/accent) → Orange   #F97316
  ADMIN (sidebar)         → Gris     #1F2937
  CTA principal           → Orange   #F97316
  Danger/Erreur           → Rouge    #EF4444
  Succès                  → Vert     #22C55E
  Trial badge             → Orange   #F97316

Fonts :
  Headings → Geist
  Body     → Plus Jakarta Sans

Breakpoints Tailwind :
  sm  640px   mobile paysage
  md  768px   tablette
  lg  1024px  desktop
  xl  1280px  grand écran

Animations GSAP :
  KPI cards   → from { y: 30, opacity: 0 }, stagger 0.1s, ease power2.out
  Table rows  → from { x: -20, opacity: 0 }, stagger 0.05s
  Page fade   → from { opacity: 0 }, duration 0.3s
  Counters    → innerHTML 0→target, duration 1.5s, snap
  PRO card    → to { scale: 1.02 }, repeat 3, yoyo: true (pulse)
  Price cross → drawSVG ou scaleX 0→1 sur une ligne barrée
```

---

## EMAILS (11 templates Resend)

Tous dans `backend/src/emails/`. Expéditeur : `Roofly <noreply@roofly.com>`

| Template | Déclencheur |
|----------|-------------|
| `WelcomeEmail` | Inscription confirmée |
| `VerifyEmailEmail` | Après register → lien activation 24h |
| `ResetPasswordEmail` | Forgot password → lien reset 1h |
| `PaymentReminderEmail` | Cron → dueDate dans 3 jours |
| `PaymentOverdueEmail` | Cron → J+1 et J+7 après dueDate |
| `PaymentReceivedEmail` | Paiement passé à PAID |
| `ContractCreatedEmail` | Nouveau contrat créé |
| `NewMessageEmail` | Nouveau message si destinataire hors ligne |
| `ReportReceivedEmail` | Signalement reçu → confirmation |
| `TrialActivatedEmail` | Admin active un trial |
| `TrialExpiringEmail` | J-2 avant expiration trial |

---

## DÉPLOIEMENT VERCEL

### `frontend/vercel.json`
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### `backend/vercel.json`
```json
{
  "rewrites": [{ "source": "/api/(.*)", "destination": "/api/index.ts" }],
  "crons": [
    { "path": "/api/cron/payment-reminders", "schedule": "0 7 * * *" },
    { "path": "/api/cron/trial-expiry-check", "schedule": "0 8 * * *" }
  ]
}
```

### Namecheap → Vercel (connexion domaine custom)
```
1. Vercel Dashboard → ton projet → Settings → Domains → Add Domain → entrer roofly.com
2. Vercel affiche les nameservers (ex: ns1.vercel-dns.com, ns2.vercel-dns.com)
3. Namecheap → Domain List → Manage → Nameservers → Custom DNS → coller les nameservers Vercel
4. Sauvegarder → propagation DNS 30 min à 24h
5. SSL automatique via Vercel Let's Encrypt après propagation
6. Ajouter aussi api.roofly.com → pointer vers le projet backend Vercel
```

### GitHub branching
```
main      → Production (auto-deploy Vercel)
dev       → Staging (Vercel Preview)
feature/* → Features (Vercel Preview par PR)
hotfix/*  → Corrections urgentes
```

### Variables d'environnement Vercel
Toutes les variables `.env` → configurer dans Vercel Dashboard → Settings → Environment Variables pour chaque projet (frontend et backend séparément).

---

## ORDRE D'IMPLÉMENTATION — 19 PHASES

Coche chaque tâche. Vérifie que tout compile avant de passer à la phase suivante.

### PHASE 1 — FONDATIONS BACKEND
- [ ] Init projet Express + TypeScript dans `backend/`
- [ ] `tsconfig.json` avec `"strict": true`
- [ ] Installer : express, @types/express, prisma, @prisma/client, better-auth, zod, helmet, cors, bcrypt, resend, socket.io, node-telegram-bot-api, @sentry/node, @sentry/profiling-node, @upstash/redis, @upstash/ratelimit
- [ ] Créer `backend/prisma/schema.prisma` (copier le schéma de ce fichier)
- [ ] Créer `backend/src/instrument.ts` (Sentry init)
- [ ] Créer `backend/src/lib/prisma.ts`, `redis.ts`, `telegram.ts`, `plans.ts`
- [ ] Créer tous les middlewares : auth, role, plan, validate, cors, rateLimiter (Upstash), security
- [ ] `npx prisma generate && npx prisma db push`
- [ ] Serveur Express dans `backend/src/index.ts` : import instrument.ts en premier, Sentry.requestHandler, helmet, cors, rate-limit
- ✅ **Checkpoint** : `npm run dev` démarre sur le port 3001 sans erreur

### PHASE 2 — AUTHENTIFICATION BACKEND
- [ ] Configurer better-auth dans `backend/src/lib/auth.ts`
- [ ] Routes auth dans `auth.routes.ts`
- [ ] Schéma Zod dans `auth.schema.ts`
- [ ] Controller : register (+Telegram), login, logout, forgot-password, reset-password, verify-email (+Telegram), me
- [ ] Templates email : `WelcomeEmail`, `VerifyEmailEmail`, `ResetPasswordEmail`
- ✅ **Checkpoint** : register → email reçu → verify-email → login → GET /auth/me retourne l'utilisateur

### PHASE 3 — FONDATIONS FRONTEND
- [ ] Init Vite + React + TypeScript dans `frontend/`
- [ ] Installer : react-router-dom, shadcn/ui, tailwindcss, zustand, @tanstack/react-query, axios, gsap, @gsap/react, i18next, react-i18next, vite-plugin-pwa, socket.io-client, posthog-js, @sentry/react
- [ ] Configurer TailwindCSS + shadcn/ui (composants de base)
- [ ] Créer `frontend/src/instrument.ts` — Sentry init frontend
- [ ] Modifier `main.tsx` — importer instrument.ts en premier, appeler initPosthog()
- [ ] Créer `lib/utils.ts`, `lib/analytics.ts`, `i18n.ts`
- [ ] Créer `types/index.ts`
- [ ] Créer stores : `authStore.ts`, `uiStore.ts`, `currencyStore.ts`, `notificationStore.ts`
- [ ] Créer `services/api.ts` (Axios + intercepteurs — injecter token auth + catch 401)
- [ ] Créer `services/auth.service.ts`
- [ ] Créer `locales/fr/translation.json` + `locales/en/translation.json`
- [ ] Configurer `vite-plugin-pwa` dans `vite.config.ts` + `public/manifest.json`
- [ ] Ajouter scripts Plausible + Meta Pixel dans `index.html`
- ✅ **Checkpoint** : `npm run dev` démarre sur le port 5173 sans erreur, Sentry initialisé

### PHASE 4 — AUTH FRONTEND
- [ ] `ProtectedRoute.tsx` — vérifie session + rôle, redirige si non autorisé
- [ ] `PublicLayout.tsx`
- [ ] `RegisterPage.tsx` — stepper 3 étapes (voir specs section ci-dessus)
- [ ] `LoginPage.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `VerifyEmailPage.tsx`
- [ ] `App.tsx` — React Router + Sentry.ErrorBoundary + QueryClientProvider + Suspense
- [ ] `useAuth.ts`
- ✅ **Checkpoint** : inscription complète → email → vérification → connexion → redirection selon rôle (OWNER→/dashboard, TENANT→/tenant/dashboard)

### PHASE 5 — LAYOUTS & NAVIGATION
- [ ] `OwnerLayout.tsx` — sidebar bleue #1E3A5F + topbar + PlanBadge + TrialBadge
- [ ] `TenantLayout.tsx` — sidebar orange #F97316 + topbar
- [ ] `AdminLayout.tsx` — sidebar grise #1F2937 + topbar
- [ ] `PlanBadge.tsx`, `TrialBadge.tsx`, `usePlan.ts`
- [ ] `PwaInstallBanner.tsx` + `usePwaInstall.ts`
- [ ] `NotificationBell.tsx`
- ✅ **Checkpoint** : navigation entre pages protégées fonctionne selon rôle, PWA banner s'affiche sur mobile

### PHASE 6 — BIENS (OWNER)
- [ ] Backend : routes + controller + schéma Zod `/api/properties` (plan.middleware sur POST)
- [ ] Frontend : `PropertiesPage`, `PropertyDetailPage`, `PropertyFormPage`
- [ ] Upload photos → Supabase Storage
- [ ] `useProperties.ts` TanStack Query
- ✅ **Checkpoint** : CRUD biens complet, upload photos fonctionne, création bloquée si limite plan atteinte

### PHASE 7 — LOCATAIRES, CONTRATS, PAIEMENTS, CHARGES
- [ ] Backend + Frontend : CRUD Tenants
- [ ] Backend + Frontend : CRUD Leases (générer `portalToken` UUID à la création)
- [ ] Backend + Frontend : Payments (enregistrement + statuts)
- [ ] Backend + Frontend : Expenses
- [ ] Emails : `ContractCreatedEmail`, `PaymentReceivedEmail`
- ✅ **Checkpoint** : flux complet proprio → locataire → contrat → paiement enregistré

### PHASE 8 — DASHBOARD OWNER
- [ ] `DashboardPage.tsx` avec `KpiCard`, `RevenueChart`, `OccupancyChart`, `RecentPayments`
- [ ] Animations GSAP : stagger cards, compteurs animés
- [ ] Données via TanStack Query
- ✅ **Checkpoint** : dashboard affiche données réelles avec animations

### PHASE 9 — ESPACE LOCATAIRE
- [ ] Backend : routes `/api/tenant/*`
- [ ] Frontend : `TenantDashboardPage`, `TenantLeasePage`, `TenantPaymentsPage`
- [ ] `TenantPortalPage.tsx` — accès public par token
- ✅ **Checkpoint** : locataire voit contrat et historique paiements

### PHASE 10 — MARKETPLACE
- [ ] Backend : `/api/marketplace/listings` public, résultats mis en cache Upstash 5 min
- [ ] Frontend : `MarketplacePage`, `PropertyListingPage`, `SearchPage`
- [ ] Filtres : pays, ville, type, prix, pièces
- [ ] Bouton "Contacter le propriétaire" → crée une conversation
- ✅ **Checkpoint** : marketplace visible sans connexion, filtres fonctionnels

### PHASE 11 — MESSAGERIE TEMPS RÉEL
- [ ] Backend : Socket.IO dans `socket.server.ts` + `messaging.socket.ts`
- [ ] Backend : routes `/api/messages`
- [ ] Frontend : `useSocket.ts` + `MessagingPage`, `ChatWindow`, `ConversationList`, `MessageBubble`
- [ ] Badge non lus en temps réel
- [ ] `NewMessageEmail` si destinataire hors ligne
- ✅ **Checkpoint** : chat temps réel fonctionne entre 2 comptes ouverts

### PHASE 12 — SIGNALEMENTS
- [ ] Backend : `/api/reports` + Telegram + `ReportReceivedEmail`
- [ ] Frontend : `ReportPage.tsx`
- ✅ **Checkpoint** : signalement soumis → email de confirmation → Telegram reçu

### PHASE 13 — PAIEMENTS AGRÉGATEURS
- [ ] `backend/src/lib/cinetpay.ts`, `fedapay.ts`, `kkiapay.ts`, `hub2.ts`, `flutterwave.ts`
- [ ] `payment-gateway.service.ts` — sélection automatique selon `User.country`
- [ ] Routes webhooks + Telegram à chaque confirmation d'abonnement
- ✅ **Checkpoint** : paiement test CinetPay en sandbox fonctionne

### PHASE 14 — PAGE PRICING
- [ ] `PricingPage.tsx` — 4 cartes, toggle mensuel/annuel, conversion devise
- [ ] Animations GSAP : stagger, pulse PRO, barre barrée
- ✅ **Checkpoint** : page /pricing responsive mobile + desktop

### PHASE 15 — PANEL ADMIN
- [ ] Backend : toutes les routes `/api/admin`
- [ ] Backend : logique trial complète (activer, révoquer, AuditLog, Telegram, email)
- [ ] Frontend : `AdminDashboardPage`, `AdminUsersPage`, `AdminUserDetailPage`
- [ ] `PlanManagerModal.tsx` — sélecteur plan + durée en jours (raccourcis 7j/14j/30j) + note
- [ ] `AdminPropertiesPage`, `AdminReportsPage`, `AdminSubscriptionsPage`
- ✅ **Checkpoint** : admin active un trial → utilisateur voit le badge "🎁 Trial PRO · X jours restants"

### PHASE 16 — CRON JOBS
- [ ] `/api/cron/payment-reminders` — relances loyers (J-3, LATE, J+7)
- [ ] `/api/cron/trial-expiry-check` — expire trials + emails + Telegram
- [ ] `backend/vercel.json` avec les deux schedules
- [ ] Emails : `PaymentReminderEmail`, `PaymentOverdueEmail`, `TrialExpiringEmail`
- ✅ **Checkpoint** : cron testé manuellement avec header Authorization: Bearer CRON_SECRET

### PHASE 17 — FINALISATION
- [ ] i18n : compléter `fr/translation.json` + `en/translation.json` pour toutes les clés
- [ ] `LanguageSwitcher.tsx` + `CurrencySwitcher.tsx` dans topbar
- [ ] PDF : reçus paiement + contrats via `@react-pdf/renderer` → upload Supabase Storage
- [ ] Mode sombre supporté via TailwindCSS dark mode
- ✅ **Checkpoint** : app complète, toutes les pages, FR/EN switchable

### PHASE 18 — TESTS
- [ ] Backend : `auth.test.ts`, `payments.test.ts`, `admin.test.ts`, `telegram.test.ts`
- [ ] Frontend : `ProtectedRoute.test.tsx`, `PlanManagerModal.test.tsx`, `usePlan.test.ts`, `PwaInstallBanner.test.tsx`
- ✅ **Checkpoint** : `npm test` passe sans erreur dans les deux projets

### PHASE 19 — DÉPLOIEMENT PRODUCTION
- [ ] `frontend/vercel.json` + `backend/vercel.json` configurés
- [ ] Toutes les variables `.env.production` renseignées dans Vercel Dashboard
- [ ] Namecheap → Custom DNS → nameservers Vercel (voir section DÉPLOIEMENT)
- [ ] Push sur `main` → auto-deploy Vercel frontend + backend
- [ ] Tester Sentry : déclencher une erreur test → vérifier réception dans dashboard
- [ ] Tester Upstash : vérifier rate-limiting en production
- [ ] Configurer les webhooks paiement avec l'URL de production dans les dashboards CinetPay/FedaPay/etc.
- ✅ **Checkpoint** : app accessible sur roofly.com + api.roofly.com, SSL actif, Sentry reçoit des events

---

*Roofly v5.1 Final — CLAUDE.md optimisé pour Claude Code*
*Stack : Supabase · Vercel · Namecheap · GitHub · Resend · better-auth · PostHog · Plausible · Sentry · Upstash · shadcn/ui · GSAP*
