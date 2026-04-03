# Roadmap — Roofly

## V1.0 — MVP (Etat actuel)

### Authentification
- [x] Inscription par email avec verification
- [x] Connexion email/password
- [x] Mot de passe oublie / reset
- [x] Gestion des roles (OWNER, TENANT, ADMIN)
- [x] Protection des routes par role
- [ ] Google OAuth (backend pret, frontend a integrer)

### Gestion Immobiliere (Owner)
- [x] CRUD proprietes avec photos et amenities
- [x] CRUD locataires avec documents d'identite et notation
- [x] CRUD baux avec depot et portail locataire
- [x] Suivi des paiements par mois (statut, methode)
- [x] Suivi des depenses par propriete
- [x] Dashboard avec KPIs et graphiques
- [x] Rapports et statistiques
- [x] Page parametres et profil

### Espace Locataire
- [x] Dashboard locataire
- [x] Consultation du bail
- [x] Historique des paiements
- [x] Parametres du compte
- [x] Portail public via token unique (sans compte)

### Administration
- [x] Dashboard admin avec stats globales
- [x] Gestion des utilisateurs (activation, plan, details)
- [x] Monitoring des proprietes et paiements
- [x] Gestion des signalements
- [x] Gestion des abonnements et essais gratuits
- [x] Parametres systeme

### Marketplace
- [x] Page d'accueil avec hero immersif
- [x] Recherche par ville, type, prix
- [x] Fiches propriete avec galerie photo
- [x] Contact proprietaire via messagerie
- [x] Filtres avances

### Messagerie
- [x] Conversations entre utilisateurs
- [x] Messages en temps reel (Socket.IO)
- [x] Notifications de nouveaux messages
- [x] Contact depuis le marketplace

### Plans et Abonnements
- [x] 4 plans : Free, Starter, Pro, Business
- [x] Limites par plan (nombre de proprietes, features)
- [x] Systeme d'essai gratuit
- [x] Historique des changements de plan
- [x] Gestion admin des plans

### Emails
- [x] 11 templates React Email
- [x] Email de bienvenue
- [x] Verification d'email
- [x] Reset de mot de passe
- [x] Creation de bail
- [x] Rappels de paiement (J-3)
- [x] Confirmation de paiement
- [x] Paiement en retard
- [x] Nouveau message
- [x] Signalement recu
- [x] Essai active / expiration

### Technique
- [x] TypeScript strict partout
- [x] Validation Zod (frontend + backend)
- [x] Rate limiting (Upstash Redis)
- [x] Monitoring Sentry
- [x] Analytics PostHog
- [x] i18n bilingue (FR/EN)
- [x] PWA installable
- [x] Deploiement Vercel

---

## V1.1 — Ameliorations prioritaires

### Paiements en ligne
- [ ] Integration CinetPay (Afrique francophone)
- [ ] Integration Flutterwave (Afrique anglophone)
- [ ] Webhook de confirmation
- [ ] Recus automatiques
- [ ] Selection automatique de la passerelle selon le pays

### Export et Documents
- [ ] Export PDF des recus de paiement
- [ ] Export PDF des contrats de bail
- [ ] Export CSV des donnees (paiements, proprietes, locataires)
- [ ] Generation de rapports PDF

### Upload de fichiers
- [ ] Upload photos proprietes via Supabase Storage
- [ ] Upload documents locataires (pieces d'identite)
- [ ] Upload contrats de bail
- [ ] Upload factures de depenses
- [ ] Compression d'images cote client

### Notifications
- [ ] Notifications push (web)
- [ ] Notifications in-app (centre de notifications)
- [ ] Preferences de notification par utilisateur
- [ ] Notifications SMS (via Twilio ou local)

### UX
- [ ] Mode sombre complet
- [ ] Amelioration du responsive mobile
- [ ] Drag & drop pour les photos
- [ ] Recherche globale (Cmd+K)
- [ ] Pagination avancee avec curseurs
- [ ] Skeleton loaders partout

---

## V1.2 — Ameliorations secondaires

### Dashboard avance
- [ ] Graphiques interactifs (Chart.js ou Recharts)
- [ ] Comparaison mensuelle des revenus
- [ ] Taux d'occupation par propriete
- [ ] Projections de revenus
- [ ] Export des graphiques en image

### Marketplace avance
- [ ] Carte interactive (Mapbox)
- [ ] Geolocalisation des proprietes
- [ ] Recherche par rayon geographique
- [ ] Favoris / wishlist
- [ ] Historique de recherche
- [ ] SEO optimise (meta tags dynamiques)

### Locataires
- [ ] Portail locataire ameliore (paiement en ligne)
- [ ] Demandes de maintenance
- [ ] Evaluation du proprietaire par le locataire
- [ ] Historique des communications

---

## V2.0 — Scale

### Multi-agences
- [ ] Organisations avec plusieurs membres
- [ ] Roles intra-organisation (admin, agent, comptable)
- [ ] Tableau de bord multi-proprietes par agent
- [ ] Attribution de proprietes aux agents
- [ ] Rapports par agent

### API publique
- [ ] Documentation Swagger/OpenAPI
- [ ] Authentification par API key
- [ ] Rate limiting par cle
- [ ] Webhooks pour les evenements
- [ ] SDK JavaScript

### Mobile
- [ ] Application React Native (iOS + Android)
- [ ] Notifications push natives
- [ ] Camera pour scanner les documents
- [ ] Mode hors-ligne avec sync

### Integrations
- [ ] Import/export depuis des tableurs
- [ ] Integration comptable (QuickBooks, Wave)
- [ ] Calendrier (Google Calendar)
- [ ] Signature electronique (DocuSign ou YouSign)
- [ ] WhatsApp Business API pour les notifications

### Performance
- [ ] CDN pour les images (Cloudinary ou Imgix)
- [ ] Server-side rendering (Next.js migration)
- [ ] Mise en cache avancee (SWR patterns)
- [ ] Optimisation des requetes Prisma
- [ ] Monitoring de performance (Web Vitals)

---

## V3.0 — Vision long terme

### Intelligence artificielle
- [ ] Estimation automatique des loyers (ML)
- [ ] Detection d'anomalies dans les paiements
- [ ] Chatbot pour les locataires
- [ ] Analyse predictive du taux de rotation
- [ ] Recommandations de prix

### Expansion geographique
- [ ] Support multi-devises avance
- [ ] Conformite legale par pays (bail type, fiscalite)
- [ ] Marketplace regional vs international
- [ ] Partenariats avec des agences locales

### Fintech
- [ ] Credit scoring des locataires
- [ ] Paiement fractionne du depot de garantie
- [ ] Assurance loyer integree
- [ ] Micro-prets pour les proprietaires
