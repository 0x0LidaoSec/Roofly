# Guide de Deploiement — Roofly

## Infrastructure

```
GitHub (0x0LidaoSec/Roofly)
    │
    ├──> Vercel (Frontend)    ──> SPA statique
    ├──> Vercel (Backend)     ──> Express serverless
    │
    ├──> Supabase             ──> PostgreSQL + Storage
    ├──> Upstash              ──> Redis (cache + rate limit)
    ├──> Resend               ──> Emails transactionnels
    └──> Sentry               ──> Monitoring + alertes
```

---

## 1. Supabase (Base de donnees)

### Configuration
1. Creer un projet sur [supabase.com](https://supabase.com)
2. Recuperer les credentials :
   - `DATABASE_URL` : Connection string avec connection pooler (port 6543)
   - `DIRECT_URL` : Connection string directe (port 5432, pour les migrations)
   - `SUPABASE_URL` : URL du projet
   - `SUPABASE_SERVICE_ROLE_KEY` : Cle service (acces complet)

### Initialisation
```bash
cd backend
npx prisma db push    # Appliquer le schema
npx prisma studio     # Verifier visuellement
```

---

## 2. Upstash Redis

### Configuration
1. Creer une base Redis sur [upstash.com](https://upstash.com)
2. Choisir la region la plus proche (EU West pour l'Afrique)
3. Recuperer :
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

**Note** : Redis est optionnel en local. Le backend gere les erreurs Redis silencieusement.

---

## 3. Resend (Emails)

### Configuration
1. Creer un compte sur [resend.com](https://resend.com)
2. Ajouter et verifier votre domaine
3. Generer une API key : `RESEND_API_KEY`
4. Configurer `FROM_EMAIL` (ex: `noreply@roofly.app`)

---

## 4. Vercel — Frontend

### Nouveau projet
1. Importer le repo GitHub sur [vercel.com](https://vercel.com)
2. Configuration :
   - **Framework Preset** : Vite
   - **Root Directory** : `frontend`
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`

### Variables d'environnement
```
VITE_API_URL=https://api.roofly.app/api
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
VITE_POSTHOG_KEY=phc_xxx
VITE_META_PIXEL_ID=xxx
```

### vercel.json (frontend)
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 5. Vercel — Backend

### Nouveau projet
1. Creer un 2e projet Vercel pour le backend
2. Configuration :
   - **Root Directory** : `backend`
   - **Build Command** : `npm run build`

### Variables d'environnement
Configurer toutes les variables listees dans le README (BDD, auth, email, redis, paiements...).

### vercel.json (backend)
```json
{
  "rewrites": [{ "source": "/api/(.*)", "destination": "/api" }],
  "functions": {
    "api/index.ts": {
      "maxDuration": 300
    }
  }
}
```

---

## 6. Sentry (Monitoring)

### Configuration
1. Creer un projet sur [sentry.io](https://sentry.io)
2. Creer 2 projets : un pour le frontend (React), un pour le backend (Node.js)
3. Recuperer les DSN respectifs

**Important** :
- Backend : `instrument.ts` doit etre le **premier import** dans `index.ts`
- Frontend : Sentry init dans `instrument.ts`, importe en premier dans `main.tsx`

---

## 7. Domaine personnalise

### DNS
```
@       A       76.76.21.21        (Vercel frontend)
api     CNAME   cname.vercel-dns.com   (Vercel backend)
```

### CORS
Mettre a jour `cors.middleware.ts` avec le domaine de production.

---

## 8. Cron Jobs

Configurer dans le dashboard Vercel du backend :

| Path | Schedule | Description |
|------|----------|-------------|
| `/api/cron/payment-reminders` | `0 7 * * *` | Rappels de paiement a 7h |
| `/api/cron/trial-expiry` | `0 8 * * *` | Verification des essais a 8h |

Proteger avec un secret dans les headers : `Authorization: Bearer CRON_SECRET`.

---

## Checklist de deploiement

### Avant le deploiement
- [ ] Toutes les variables d'environnement sont configurees
- [ ] `npx prisma db push` execute sur la BDD de production
- [ ] Build frontend : `npm run build` passe sans erreur
- [ ] Build backend : `npm run build` passe sans erreur
- [ ] Tests : `npm test` passe

### Apres le deploiement
- [ ] Verifier la page d'accueil (marketplace)
- [ ] Tester l'inscription et la connexion
- [ ] Verifier l'envoi d'emails (verification, welcome)
- [ ] Tester la messagerie temps reel
- [ ] Verifier les cron jobs
- [ ] Verifier Sentry (declencher une erreur test)
- [ ] Verifier les analytics (PostHog, Plausible)

---

## Rollback

En cas de probleme :
1. **Vercel** : Reverter vers un deploiement precedent via le dashboard
2. **BDD** : Les migrations Prisma sont incrementales, pas de rollback automatique
3. **Git** : `git revert HEAD` pour annuler le dernier commit
