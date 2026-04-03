# Schema de la Base de Donnees — Roofly

ORM : **Prisma** | BDD : **Supabase (PostgreSQL)**

## Diagramme des relations

```
┌─────────┐     ┌──────────┐     ┌─────────┐
│  User   │────<│ Property │────<│  Lease  │──── Tenant
│ (Owner) │     │          │     │         │
└─────────┘     └──────────┘     └─────────┘
     │               │                │
     │               ├───< Expense    ├───< Payment
     │               │                │
     │               └───< Report     │
     │                                │
     ├───< Message ───> Conversation  │
     ├───< Report                     │
     ├───< AuditLog                   │
     └───< PlanHistory               │
```

---

## Modeles

### User
Utilisateur de la plateforme (proprietaire, locataire ou admin).

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| email | String (unique) | Adresse email |
| firstName | String | Prenom |
| lastName | String | Nom |
| phone | String | Telephone |
| country | String | Pays |
| avatarUrl | String? | URL de la photo de profil |
| role | Role | TENANT, OWNER ou ADMIN |
| plan | Plan | FREE, STARTER, PRO ou BUSINESS |
| planSource | PlanSource | SELF_PAID, ADMIN_GRANTED ou TRIAL |
| trialPlan | Plan? | Plan en cours d'essai |
| trialStartedAt | DateTime? | Debut de l'essai |
| trialEndsAt | DateTime? | Fin de l'essai |
| trialUsedPlans | String[] | Plans deja essayes |
| emailVerified | Boolean | Email verifie |
| isActive | Boolean | Compte actif |
| currency | String | Devise par defaut (XOF) |
| ownerType | OwnerType? | INDIVIDUAL ou AGENCY |
| paymentGatewayCustomerId | String? | ID client passerelle de paiement |

### Property
Bien immobilier gere par un proprietaire.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| name | String | Nom du bien |
| type | PropertyType | HOUSE, APARTMENT, COMMERCIAL, LAND, STUDIO, VILLA |
| address | String | Adresse |
| city | String | Ville |
| country | String | Pays |
| currency | String | Devise (XOF) |
| rentAmount | Float | Montant du loyer |
| status | PropertyStatus | AVAILABLE, RENTED, MAINTENANCE |
| surface | Float? | Surface en m2 |
| rooms | Int? | Nombre de pieces |
| bathrooms | Int? | Nombre de salles de bain |
| description | String? | Description |
| photos | String[] | URLs des photos |
| amenities | String[] | Equipements |
| isPublished | Boolean | Publie sur le marketplace |
| publishedAt | DateTime? | Date de publication |
| ownerId | String (FK) | Proprietaire |

### Tenant
Locataire enregistre par un proprietaire.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| firstName | String | Prenom |
| lastName | String | Nom |
| phone | String (unique) | Telephone |
| email | String? | Email |
| idType | String? | Type de piece d'identite |
| idNumber | String? | Numero de piece |
| idDocUrl | String? | URL du document |
| rating | TenantRating | UNRATED, GOOD, AVERAGE, BAD |
| userId | String? | Lien vers le compte User (si le locataire a un compte) |
| ownerId | String (FK) | Proprietaire qui l'a enregistre |
| notes | String? | Notes privees |

### Lease
Bail liant une propriete a un locataire.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| propertyId | String (FK) | Propriete |
| tenantId | String (FK) | Locataire |
| ownerId | String (FK) | Proprietaire |
| startDate | DateTime | Date de debut |
| endDate | DateTime? | Date de fin |
| rentAmount | Float | Montant du loyer |
| currency | String | Devise |
| deposit | Float | Caution |
| paymentDay | Int | Jour de paiement (1-31) |
| status | LeaseStatus | ACTIVE, EXPIRED, TERMINATED |
| contractUrl | String? | URL du contrat signe |
| portalToken | String? (unique) | Token d'acces au portail locataire |

### Payment
Paiement de loyer pour un bail.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| amount | Float | Montant |
| currency | String | Devise |
| month | String | Mois concerne (ex: "2024-03") |
| dueDate | DateTime | Date d'echeance |
| paidAt | DateTime? | Date de paiement effectif |
| method | PaymentMethod? | Methode de paiement |
| gatewayTransactionId | String? | ID transaction passerelle |
| status | PaymentStatus | PENDING, PAID, LATE, FAILED |
| receiptUrl | String? | URL du recu |
| leaseId | String (FK) | Bail |
| tenantId | String (FK) | Locataire |

### Expense
Depense liee a une propriete.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| type | ExpenseType | REPAIRS, TAXES, INSURANCE, MANAGEMENT, OTHER |
| amount | Float | Montant |
| currency | String | Devise |
| date | DateTime | Date de la depense |
| description | String? | Description |
| invoiceUrl | String? | URL de la facture |
| propertyId | String (FK) | Propriete |

### Conversation / Message
Systeme de messagerie entre utilisateurs.

**Conversation**
| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant unique |
| propertyId | String? | Propriete associee |
| lastMessageAt | DateTime? | Dernier message |

**ConversationParticipant** (table de liaison)
| Champ | Type |
|-------|------|
| userId | String (FK) |
| conversationId | String (FK) |

**Message**
| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant |
| content | String | Contenu |
| senderId | String (FK) | Expediteur |
| receiverId | String (FK) | Destinataire |
| conversationId | String (FK) | Conversation |
| isRead | Boolean | Lu |
| attachmentUrl | String? | Piece jointe |

### Notification
Notification systeme.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant |
| type | NotificationType | Type (REMINDER_3, OVERDUE_1, etc.) |
| channel | String | Canal (email, push, sms) |
| userId | String | Destinataire |
| isRead | Boolean | Lue |
| payload | Json? | Donnees supplementaires |
| sentAt | DateTime? | Date d'envoi |

### Report
Signalement d'un utilisateur ou d'une propriete.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant |
| type | ReportType | SCAM, FAKE_LISTING, HARASSMENT, PAYMENT_DISPUTE, OTHER |
| description | String | Description du probleme |
| reporterId | String (FK) | Auteur du signalement |
| targetUserId | String? (FK) | Utilisateur cible |
| targetPropertyId | String? (FK) | Propriete cible |
| status | ReportStatus | PENDING, REVIEWED, RESOLVED, DISMISSED |
| adminNote | String? | Note de l'admin |

### AuditLog
Journal d'audit des actions admin.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant |
| action | String | Action (ex: "USER_PLAN_CHANGED") |
| actorId | String (FK) | Admin qui a effectue l'action |
| targetId | String | ID de la cible |
| targetType | String | Type de cible ("User", "Property", etc.) |
| metadata | Json? | Donnees supplementaires |

### PlanHistory
Historique des changements de plan.

| Champ | Type | Description |
|-------|------|-------------|
| id | String (CUID) | Identifiant |
| userId | String (FK) | Utilisateur |
| previousPlan | Plan | Plan precedent |
| newPlan | Plan | Nouveau plan |
| changeType | PlanChangeType | UPGRADED, DOWNGRADED, TRIAL_STARTED, etc. |
| adminId | String? | Admin qui a effectue le changement |
| trialDays | Int? | Duree de l'essai |
| note | String? | Note |

---

## Enums

| Enum | Valeurs |
|------|---------|
| Role | TENANT, OWNER, ADMIN |
| Plan | FREE, STARTER, PRO, BUSINESS |
| PlanSource | SELF_PAID, ADMIN_GRANTED, TRIAL |
| PlanChangeType | UPGRADED, DOWNGRADED, TRIAL_STARTED, TRIAL_ENDED, ADMIN_GRANTED, ADMIN_REVOKED |
| OwnerType | INDIVIDUAL, AGENCY |
| PropertyType | HOUSE, APARTMENT, COMMERCIAL, LAND, STUDIO, VILLA |
| PropertyStatus | AVAILABLE, RENTED, MAINTENANCE |
| LeaseStatus | ACTIVE, EXPIRED, TERMINATED |
| PaymentMethod | CASH, MOBILE_MONEY, BANK_TRANSFER, CINETPAY, FEDAPAY, KKIAPAY, HUB2, FLUTTERWAVE |
| PaymentStatus | PENDING, PAID, LATE, FAILED |
| TenantRating | UNRATED, GOOD, AVERAGE, BAD |
| ExpenseType | REPAIRS, TAXES, INSURANCE, MANAGEMENT, OTHER |
| ReportType | SCAM, FAKE_LISTING, HARASSMENT, PAYMENT_DISPUTE, OTHER |
| ReportStatus | PENDING, REVIEWED, RESOLVED, DISMISSED |
| NotificationType | REMINDER_3, OVERDUE_1, OVERDUE_7, NEW_MESSAGE, PAYMENT_RECEIVED, REPORT_SUBMITTED, TRIAL_STARTED, TRIAL_ENDING, TRIAL_EXPIRED |
