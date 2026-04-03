# Architecture Technique — Roofly

## Vue d'ensemble

Roofly est une application monorepo composee de deux projets deployes separement sur Vercel :

```
Client (React SPA)  ──HTTP/WS──>  Serveur (Express API)  ──SQL──>  Supabase (PostgreSQL)
     │                                  │                              │
     │                                  ├── Upstash Redis (cache)      │
     │                                  ├── Resend (emails)            │
     │                                  ├── Sentry (monitoring)        │
     │                                  └── Telegram (alertes admin)   │
     │                                                                 │
     └── Sentry, PostHog, Meta Pixel (analytics)                       │
```

---

## Frontend — React SPA

### Stack
- **React 18** avec **TypeScript strict**
- **Vite** pour le build et le dev server
- **TailwindCSS** pour le styling utilitaire
- **React Router v6** avec lazy loading (code splitting automatique)

### Patterns d'architecture

#### State Management
```
Zustand Stores (global)     TanStack Query (server state)
├── authStore               ├── useQuery (lecture + cache)
├── uiStore                 └── useMutation (ecriture + invalidation)
├── currencyStore
└── notificationStore
```

- **Zustand** : etat global client (authentification, preferences UI, devise, toasts)
- **TanStack Query** : etat serveur avec cache automatique, staleTime de 5 minutes, 1 retry

#### Couche Services
Chaque domaine a son propre service qui encapsule les appels API :
```
services/
├── api.ts              # Instance Axios avec intercepteurs (auth token, 401 auto-logout)
├── auth.service.ts     # register, login, logout, verify, resetPassword
├── properties.service.ts
├── tenants.service.ts
├── leases.service.ts
├── payments.service.ts
├── expenses.service.ts
├── messaging.service.ts
├── marketplace.service.ts
├── reports.service.ts
├── admin.service.ts
└── currency.service.ts
```

#### Hooks personnalises
Chaque hook encapsule la logique TanStack Query pour un domaine :
```
hooks/
├── useAuth.ts          # login/logout/register avec redirection
├── useProperties.ts    # useQuery + useMutation pour les proprietes
├── useTenants.ts
├── useLeases.ts
├── usePayments.ts
├── useExpenses.ts
├── useMessages.ts      # messagerie + Socket.IO
├── usePlan.ts          # verification des limites du plan
├── useSocket.ts        # connexion Socket.IO
└── usePwaInstall.ts    # detection installation PWA
```

#### Routing
4 layouts imbriques avec `<Outlet />` :
- **PublicLayout** : header transparent + footer (marketplace, pricing, auth)
- **OwnerLayout** : sidebar navy + header avec notifications
- **TenantLayout** : sidebar orange + header
- **AdminLayout** : sidebar sombre + header

Routes protegees via `<ProtectedRoute role="OWNER|TENANT|ADMIN" />`.

---

## Backend — Express API

### Stack
- **Node.js 20** + **Express** + **TypeScript strict**
- **Prisma** ORM avec **Supabase** (PostgreSQL)
- **better-auth** pour l'authentification
- **Upstash Redis** pour le cache et le rate limiting
- **Socket.IO** pour le temps reel
- **Resend** + **React Email** pour les emails

### Architecture des couches

```
Routes  →  Middlewares  →  Controllers  →  Prisma/Services
  │           │                │
  │           ├── auth         ├── Prisma (BDD)
  │           ├── role         ├── Redis (cache)
  │           ├── plan         ├── Resend (email)
  │           ├── validate     ├── Socket.IO (temps reel)
  │           ├── rateLimit    └── Telegram (alertes)
  │           └── security
  │
  └── Schemas Zod (validation des entrees)
```

### Middlewares
| Middleware | Role |
|-----------|------|
| `auth.middleware` | Verifie le token JWT, injecte `req.user` |
| `role.middleware` | Verifie le role (OWNER, TENANT, ADMIN) |
| `plan.middleware` | Verifie les limites du plan (nb proprietes, features) |
| `validate.middleware` | Valide le body/query avec les schemas Zod |
| `rateLimiter.middleware` | Rate limiting via Upstash Redis |
| `security.middleware` | Headers de securite (helmet, CORS) |
| `cors.middleware` | Configuration CORS dynamique |

### Emails (11 templates React Email)
| Template | Declencheur |
|----------|-------------|
| WelcomeEmail | Inscription |
| VerifyEmailEmail | Verification email |
| ResetPasswordEmail | Mot de passe oublie |
| ContractCreatedEmail | Nouveau bail |
| PaymentReminderEmail | Rappel J-3 avant echeance |
| PaymentReceivedEmail | Paiement recu |
| PaymentOverdueEmail | Paiement en retard |
| NewMessageEmail | Nouveau message |
| ReportReceivedEmail | Signalement recu |
| TrialActivatedEmail | Essai gratuit active |
| TrialExpiringEmail | Essai expire bientot |

### Temps reel (Socket.IO)
- Evenements : `message:new`, `message:read`, `notification:new`
- Authentification par token JWT
- Rooms par conversation ID

---

## Base de donnees

### Modeles principaux

```
User ──< Property ──< Lease >── Tenant
                       │
                       ├──< Payment
                       │
Property ──< Expense

User ──< Message >── Conversation
User ──< Report
User ──< AuditLog
User ──< PlanHistory
```

### Relations cles
- Un **User** (OWNER) possede plusieurs **Property**
- Un **Property** peut avoir plusieurs **Lease**
- Un **Lease** lie un **Property** a un **Tenant**
- Un **Lease** genere plusieurs **Payment**
- Les **Conversation** lient deux **User** via **ConversationParticipant**

Voir [database.md](./database.md) pour le schema complet.

---

## Deploiement

### Vercel
- **Frontend** : SPA statique, rewrite `/*` → `/index.html`
- **Backend** : Express serverless via `api/index.ts`, timeout 300s

### Services externes
| Service | Usage | Plan |
|---------|-------|------|
| Supabase | PostgreSQL + Storage | Free / Pro |
| Upstash | Redis serverless | Free / Pay-as-you-go |
| Resend | Emails transactionnels | Free (100/jour) |
| Sentry | Error tracking | Free |
| PostHog | Product analytics | Free |

### Cron Jobs (Vercel)
| Job | Schedule | Description |
|-----|----------|-------------|
| Payment reminders | 7h00 quotidien | Rappels de paiement J-3 |
| Trial expiry check | 8h00 quotidien | Verification expiration essais |

---

## Securite

- Authentification JWT via better-auth
- Rate limiting par IP (Upstash Redis)
- Validation stricte des entrees (Zod)
- CORS configure par environnement
- Headers de securite (Helmet)
- Tokens de portail locataire (acces sans compte)
- Audit logs pour les actions admin
- XSS prevention (React echappe par defaut)
