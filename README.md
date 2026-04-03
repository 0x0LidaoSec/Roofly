<p align="center">
  <img src="https://img.shields.io/badge/Roofly-Pan--African%20Real%20Estate-1E3A5F?style=for-the-badge&labelColor=0D1B2E" alt="Roofly" />
</p>

<h1 align="center">Roofly</h1>
<p align="center">
  <strong>La plateforme de gestion immobiliere de prestige en Afrique subsaharienne.</strong>
</p>
<p align="center">
  <a href="#fonctionnalites">Fonctionnalites</a> &bull;
  <a href="#tech-stack">Tech Stack</a> &bull;
  <a href="#installation">Installation</a> &bull;
  <a href="#architecture">Architecture</a> &bull;
  <a href="#documentation">Documentation</a> &bull;
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" />
</p>

---

## Presentation

**Roofly** est un SaaS complet de gestion immobiliere concu pour les proprietaires, locataires et agences immobilieres en Afrique subsaharienne. La plateforme offre une experience haut de gamme inspiree des meilleures agences immobilieres de luxe, avec un systeme de paiement integre aux passerelles africaines (CinetPay, Flutterwave, FedaPay, KKiaPay, Hub2).

### Pourquoi Roofly ?

- **100% adapte a l'Afrique** : passerelles de paiement locales (Mobile Money, XOF/XAF/NGN), couverture de 15+ pays
- **3 roles distincts** : Proprietaire, Locataire, Administrateur — chacun avec son dashboard dedie
- **4 plans tarifaires** : Free, Starter, Pro, Business — avec systeme d'essai gratuit
- **Temps reel** : messagerie instantanee via Socket.IO
- **Bilingue** : Francais (par defaut) + Anglais

---

## Fonctionnalites

### Proprietaire (Owner)
| Module | Description |
|--------|-------------|
| Dashboard | KPIs en temps reel, graphiques de revenus, actions rapides |
| Proprietes | CRUD complet, photos multiples, publication sur le Marketplace |
| Locataires | Gestion, notation, documents d'identite |
| Baux | Creation, suivi, portail locataire avec token unique |
| Paiements | Suivi par mois, relances automatiques, recus PDF |
| Depenses | Suivi par propriete (reparations, taxes, assurance) |
| Rapports | Analytics avances, export PDF/CSV |
| Messagerie | Chat en temps reel avec les locataires |
| Marketplace | Publication des biens disponibles |

### Locataire (Tenant)
- Dashboard avec rappels de paiement
- Consultation du bail et de l'historique des paiements
- Messagerie avec le proprietaire
- Portail public via lien unique (sans compte)
- Signalement de problemes

### Administrateur (Admin)
- Vue globale de la plateforme
- Gestion des utilisateurs (activation, plan, ban)
- Monitoring des paiements et proprietes
- Gestion des signalements
- Gestion des abonnements et essais gratuits
- Logs d'audit

### Marketplace Public
- Recherche par ville, type, prix
- Filtres avances
- Fiches propriete immersives (galerie photo, contact direct)
- Optimise SEO

---

## Tech Stack

### Frontend
| Technologie | Usage |
|-------------|-------|
| React 18 | UI framework |
| TypeScript (strict) | Typage statique |
| Vite | Build tool & dev server |
| TailwindCSS | Styling utilitaire |
| React Router v6 | Routing avec lazy loading |
| Zustand | State management global |
| TanStack Query v5 | Server state & cache |
| react-hook-form + Zod | Formulaires & validation |
| Socket.IO Client | Messagerie temps reel |
| i18next | Internationalisation FR/EN |
| Lucide React | Icones |
| Sentry | Error tracking |
| PostHog | Product analytics |

### Backend
| Technologie | Usage |
|-------------|-------|
| Node.js 20 | Runtime |
| Express | HTTP framework |
| TypeScript (strict) | Typage statique |
| Prisma | ORM & migrations |
| Supabase (PostgreSQL) | Base de donnees |
| better-auth | Authentification (email + Google OAuth) |
| Upstash Redis | Cache & rate limiting |
| Socket.IO | Websockets temps reel |
| Resend + React Email | Emails transactionnels (11 templates) |
| Sentry | Error tracking |

### Passerelles de Paiement
| Passerelle | Couverture |
|------------|-----------|
| CinetPay | BJ, BF, CM, CI, GN, ML, NE, SN, TG |
| FedaPay | BJ, BF, CI, GN, ML, NE, SN, TG |
| KKiaPay | BJ, CI, SN, TG |
| Hub2 | Cross-border XOF/XAF/USD |
| Flutterwave | NG, GH, ZA, KE + 20 pays |

### Deploiement
| Service | Usage |
|---------|-------|
| Vercel | Hosting (frontend SPA + backend serverless) |
| Supabase | Base de donnees PostgreSQL |
| Upstash | Redis serverless |
| Resend | Service email |
| Sentry | Monitoring |

---

## Installation

### Pre-requis

- Node.js >= 20
- npm >= 9
- Compte Supabase (base de donnees)
- Compte Upstash (Redis) — optionnel en local

### 1. Cloner le repository

```bash
git clone https://github.com/0x0LidaoSec/Roofly.git
cd Roofly
```

### 2. Installer les dependances

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 3. Configurer les variables d'environnement

**Frontend** (`frontend/.env`) :
```env
VITE_API_URL=http://localhost:3001/api
VITE_SENTRY_DSN=
VITE_POSTHOG_KEY=
VITE_META_PIXEL_ID=
```

**Backend** (`backend/.env`) :
```env
# Base de donnees
DATABASE_URL=postgresql://user:password@host:5432/roofly
DIRECT_URL=postgresql://user:password@host:5432/roofly

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Auth
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=http://localhost:3001
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx

# Email
RESEND_API_KEY=re_xxx
FROM_EMAIL=noreply@roofly.app

# Redis (optionnel en local)
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx

# Monitoring
SENTRY_DSN=https://xxx@sentry.io/xxx

# Notifications Telegram
TELEGRAM_BOT_TOKEN=xxx
TELEGRAM_CHAT_ID=xxx

# Passerelles de paiement
CINETPAY_API_KEY=xxx
CINETPAY_SITE_ID=xxx
FEDAPAY_SECRET_KEY=xxx
KKIAPAY_PRIVATE_KEY=xxx
HUB2_API_KEY=xxx
HUB2_MERCHANT_ID=xxx
FLUTTERWAVE_SECRET_KEY=xxx
```

### 4. Initialiser la base de donnees

```bash
cd backend
npx prisma generate
npx prisma db push
```

### 5. Lancer en developpement

```bash
# Terminal 1 — Backend (port 3001)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Ouvrir http://localhost:5173

---

## Architecture

```
Roofly/
├── frontend/                    # React SPA
│   ├── src/
│   │   ├── pages/              # 41 pages (auth, owner, tenant, admin, marketplace)
│   │   ├── components/         # 12 composants (layouts + shared)
│   │   ├── hooks/              # 10 hooks personnalises
│   │   ├── services/           # 12 clients API Axios
│   │   ├── store/              # 4 stores Zustand
│   │   ├── locales/            # i18n (FR + EN)
│   │   ├── types/              # Types TypeScript partages
│   │   └── lib/                # Utilitaires
│   └── vercel.json
│
├── backend/                     # Express API
│   ├── src/
│   │   ├── routes/             # 15 fichiers de routes
│   │   ├── controllers/        # Logique metier
│   │   ├── middlewares/        # Auth, role, plan, validation, rate-limit
│   │   ├── schemas/            # Validation Zod
│   │   ├── emails/             # 11 templates React Email
│   │   ├── socket/             # Socket.IO handlers
│   │   ├── lib/                # Prisma, Auth, Redis, Resend, Telegram
│   │   └── types/
│   ├── prisma/schema.prisma    # Schema BDD (14 modeles, 16 enums)
│   ├── api/index.ts            # Entry point Vercel serverless
│   └── vercel.json
│
├── CLAUDE.md                    # Instructions pour Claude Code
└── README.md
```

### Schema de la Base de Donnees

14 modeles : `User`, `Property`, `Tenant`, `Lease`, `Payment`, `Expense`, `Conversation`, `ConversationParticipant`, `Message`, `Notification`, `Report`, `AuditLog`, `PlanHistory`

16 enums : `Role`, `Plan`, `PlanSource`, `PlanChangeType`, `OwnerType`, `PropertyType`, `PropertyStatus`, `LeaseStatus`, `PaymentMethod`, `PaymentStatus`, `TenantRating`, `ExpenseType`, `ReportType`, `ReportStatus`, `NotificationType`

---

## Scripts

### Frontend
```bash
npm run dev       # Serveur de dev (port 5173)
npm run build     # Build de production
npm run lint      # TypeScript + ESLint
npm test          # Tests Vitest
```

### Backend
```bash
npm run dev       # Serveur de dev (port 3001)
npm run build     # Compilation TypeScript
npm test          # Tests Jest + Supertest
npx prisma generate   # Regenerer le client Prisma
npx prisma db push    # Appliquer le schema
npx prisma studio     # Interface graphique BDD
```

---

## Deploiement

Le projet est deploye sur **Vercel** en deux projets separes :

- **Frontend** : SPA statique avec rewrite `/* -> /index.html`
- **Backend** : Express serverless via `api/index.ts`

### Branches Git
- `main` : production
- `dev` : staging
- `feature/*` : nouvelles fonctionnalites
- `hotfix/*` : corrections urgentes

---

## Documentation

La documentation complete est disponible dans le dossier [`documentation/`](./documentation/) :

- [Architecture technique](./documentation/architecture.md)
- [API Routes](./documentation/api-routes.md)
- [Schema de la base de donnees](./documentation/database.md)
- [Guide de deploiement](./documentation/deployment.md)
- [Design System](./documentation/design-system.md)
- [Roadmap](./documentation/roadmap.md)

---

## Roadmap

### V1.0 — MVP (Actuel)
- [x] Authentification (email + verification)
- [x] CRUD Proprietes, Locataires, Baux, Paiements, Depenses
- [x] Dashboard Proprietaire, Locataire, Admin
- [x] Marketplace public
- [x] Messagerie temps reel
- [x] Systeme de signalement
- [x] Plans et essais gratuits
- [x] 11 templates email
- [x] i18n FR/EN
- [x] PWA installable

### V1.1 — Ameliorations
- [ ] Mode sombre
- [ ] Export PDF des recus et contrats
- [ ] Notifications push
- [ ] Paiements en ligne (integration CinetPay / Flutterwave)
- [ ] Google OAuth login
- [ ] Upload de photos via Supabase Storage

### V2.0 — Scale
- [ ] Multi-agences avec gestion d'equipe
- [ ] API publique documentee
- [ ] Tableau de bord analytique avance
- [ ] Application mobile (React Native)
- [ ] Geolocalisation des proprietes (Mapbox)
- [ ] Signature electronique des baux

---

## Contribution

```bash
# Creer une branche
git checkout -b feature/ma-fonctionnalite

# Developper et tester
npm run build && npm test

# Commit avec convention
git commit -m "feat: description de la fonctionnalite"

# Push et creer une PR
git push origin feature/ma-fonctionnalite
```

### Conventions de commit
- `feat:` nouvelle fonctionnalite
- `fix:` correction de bug
- `refactor:` refactoring sans changement fonctionnel
- `docs:` documentation
- `style:` formatage, CSS
- `test:` ajout/modification de tests

---

## Licence

Projet prive. Tous droits reserves.

---

<p align="center">
  <strong>Roofly</strong> — L'immobilier de prestige en Afrique.<br/>
  <sub>Concu avec soin pour le marche africain.</sub>
</p>
