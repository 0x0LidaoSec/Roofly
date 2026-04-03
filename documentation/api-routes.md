# API Routes — Roofly Backend

Base URL : `/api`

## Authentification

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/auth/register` | Inscription (email, password, role) | Non |
| POST | `/auth/login` | Connexion | Non |
| POST | `/auth/logout` | Deconnexion | Oui |
| GET | `/auth/me` | Profil utilisateur courant | Oui |
| PUT | `/auth/me` | Mise a jour profil | Oui |
| POST | `/auth/forgot-password` | Demande reset password | Non |
| POST | `/auth/reset-password` | Reset password avec token | Non |
| GET | `/auth/verify-email/:token` | Verification email | Non |
| POST | `/auth/resend-verification` | Renvoyer email de verification | Non |
| GET | `/auth/callback/google` | Callback Google OAuth | Non |

## Proprietes

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/properties` | Lister les proprietes du proprietaire | Oui | OWNER |
| GET | `/properties/:id` | Detail d'une propriete | Oui | OWNER |
| POST | `/properties` | Creer une propriete | Oui | OWNER |
| PUT | `/properties/:id` | Modifier une propriete | Oui | OWNER |
| DELETE | `/properties/:id` | Supprimer une propriete | Oui | OWNER |
| POST | `/properties/:id/publish` | Publier sur le marketplace | Oui | OWNER (PRO+) |
| POST | `/properties/:id/unpublish` | Retirer du marketplace | Oui | OWNER |

## Locataires

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/tenants` | Lister les locataires | Oui | OWNER |
| GET | `/tenants/:id` | Detail d'un locataire | Oui | OWNER |
| POST | `/tenants` | Creer un locataire | Oui | OWNER |
| PUT | `/tenants/:id` | Modifier un locataire | Oui | OWNER |
| DELETE | `/tenants/:id` | Supprimer un locataire | Oui | OWNER |

## Baux (Leases)

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/leases` | Lister les baux | Oui | OWNER |
| GET | `/leases/:id` | Detail d'un bail | Oui | OWNER |
| POST | `/leases` | Creer un bail | Oui | OWNER |
| PUT | `/leases/:id` | Modifier un bail | Oui | OWNER |
| DELETE | `/leases/:id` | Resilier un bail | Oui | OWNER |
| POST | `/leases/:id/generate-portal` | Generer un lien portail locataire | Oui | OWNER |

## Paiements

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/payments` | Lister les paiements | Oui | OWNER |
| GET | `/payments/:id` | Detail d'un paiement | Oui | OWNER |
| POST | `/payments` | Creer un paiement | Oui | OWNER |
| PUT | `/payments/:id` | Modifier un paiement (statut, methode) | Oui | OWNER |
| DELETE | `/payments/:id` | Supprimer un paiement | Oui | OWNER |
| POST | `/payments/:id/receipt` | Generer un recu PDF | Oui | OWNER |

## Depenses

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/expenses` | Lister les depenses | Oui | OWNER |
| GET | `/expenses/:id` | Detail d'une depense | Oui | OWNER |
| POST | `/expenses` | Creer une depense | Oui | OWNER |
| PUT | `/expenses/:id` | Modifier une depense | Oui | OWNER |
| DELETE | `/expenses/:id` | Supprimer une depense | Oui | OWNER |

## Messagerie

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/messages/conversations` | Lister les conversations | Oui | Tous |
| GET | `/messages/conversations/:id` | Detail conversation + messages | Oui | Tous |
| POST | `/messages/conversations` | Creer une conversation | Oui | Tous |
| POST | `/messages/conversations/:id/messages` | Envoyer un message | Oui | Tous |
| PUT | `/messages/:id/read` | Marquer comme lu | Oui | Tous |

## Marketplace

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | `/marketplace` | Lister les proprietes publiees | Non |
| GET | `/marketplace/:id` | Detail d'une propriete publiee | Non |

Query params pour filtres : `city`, `country`, `type`, `minPrice`, `maxPrice`, `page`, `limit`

## Portail Locataire

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | `/portal/:token` | Acceder au portail locataire (bail + paiements) | Non |

## Dashboard

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/dashboard/owner` | Stats proprietaire (KPIs, graphiques) | Oui | OWNER |
| GET | `/dashboard/tenant` | Stats locataire | Oui | TENANT |

## Espace Locataire

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/tenant/lease` | Bail du locataire connecte | Oui | TENANT |
| GET | `/tenant/payments` | Paiements du locataire | Oui | TENANT |
| PUT | `/tenant/settings` | Parametres du locataire | Oui | TENANT |

## Signalements

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/reports` | Soumettre un signalement | Oui |
| GET | `/reports` | Lister ses signalements | Oui |

## Upload

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/upload` | Upload de fichier (photos, documents) | Oui |
| DELETE | `/upload/:key` | Supprimer un fichier | Oui |

## Administration

| Methode | Route | Description | Auth | Role |
|---------|-------|-------------|------|------|
| GET | `/admin/dashboard` | Stats globales plateforme | Oui | ADMIN |
| GET | `/admin/users` | Lister tous les utilisateurs | Oui | ADMIN |
| GET | `/admin/users/:id` | Detail utilisateur | Oui | ADMIN |
| PUT | `/admin/users/:id` | Modifier utilisateur (plan, statut) | Oui | ADMIN |
| PUT | `/admin/users/:id/plan` | Changer le plan d'un utilisateur | Oui | ADMIN |
| POST | `/admin/users/:id/trial` | Activer un essai gratuit | Oui | ADMIN |
| GET | `/admin/properties` | Toutes les proprietes | Oui | ADMIN |
| GET | `/admin/payments` | Tous les paiements | Oui | ADMIN |
| GET | `/admin/reports` | Tous les signalements | Oui | ADMIN |
| PUT | `/admin/reports/:id` | Traiter un signalement | Oui | ADMIN |
| GET | `/admin/subscriptions` | Tous les abonnements | Oui | ADMIN |

## Cron Jobs

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/cron/payment-reminders` | Envoyer les rappels de paiement | Cron secret |
| POST | `/cron/trial-expiry` | Verifier les essais expires | Cron secret |

---

## Codes de reponse

| Code | Signification |
|------|---------------|
| 200 | Succes |
| 201 | Cree avec succes |
| 400 | Requete invalide (validation Zod) |
| 401 | Non authentifie |
| 403 | Non autorise (role ou plan insuffisant) |
| 404 | Ressource introuvable |
| 409 | Conflit (email deja utilise, etc.) |
| 429 | Rate limit atteint |
| 500 | Erreur serveur |

## Format de pagination

```json
{
  "data": [...],
  "total": 42,
  "page": 1,
  "limit": 20,
  "totalPages": 3
}
```
