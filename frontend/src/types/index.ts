export type Role = 'TENANT' | 'OWNER' | 'ADMIN'
export type Plan = 'FREE' | 'STARTER' | 'PRO' | 'BUSINESS'
export type PlanSource = 'SELF_PAID' | 'ADMIN_GRANTED' | 'TRIAL'
export type OwnerType = 'INDIVIDUAL' | 'AGENCY'
export type PropertyType = 'HOUSE' | 'APARTMENT' | 'COMMERCIAL' | 'LAND' | 'STUDIO' | 'VILLA'
export type PropertyStatus = 'AVAILABLE' | 'RENTED' | 'MAINTENANCE'
export type LeaseStatus = 'ACTIVE' | 'EXPIRED' | 'TERMINATED'
export type PaymentMethod =
  | 'CASH'
  | 'MOBILE_MONEY'
  | 'BANK_TRANSFER'
  | 'CINETPAY'
  | 'FEDAPAY'
  | 'KKIAPAY'
  | 'HUB2'
  | 'FLUTTERWAVE'
export type PaymentStatus = 'PENDING' | 'PAID' | 'LATE' | 'FAILED'
export type TenantRating = 'UNRATED' | 'GOOD' | 'AVERAGE' | 'BAD'
export type ExpenseType = 'REPAIRS' | 'TAXES' | 'INSURANCE' | 'MANAGEMENT' | 'OTHER'
export type ReportType = 'SCAM' | 'FAKE_LISTING' | 'HARASSMENT' | 'PAYMENT_DISPUTE' | 'OTHER'
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string
  country: string
  avatarUrl: string | null
  role: Role
  plan: Plan
  planSource: PlanSource
  trialPlan: Plan | null
  trialStartedAt: string | null
  trialEndsAt: string | null
  emailVerified: boolean
  isActive: boolean
  currency: string
  ownerType: OwnerType | null
  createdAt: string
  updatedAt: string
}

export interface Property {
  id: string
  name: string
  type: PropertyType
  address: string
  city: string
  country: string
  currency: string
  rentAmount: number
  status: PropertyStatus
  surface: number | null
  rooms: number | null
  bathrooms: number | null
  description: string | null
  photos: string[]
  amenities: string[]
  isPublished: boolean
  publishedAt: string | null
  ownerId: string
  createdAt: string
  updatedAt: string
  leases?: Lease[]
}

export interface Tenant {
  id: string
  firstName: string
  lastName: string
  phone: string
  email: string | null
  idType: string | null
  idNumber: string | null
  idDocUrl: string | null
  rating: TenantRating
  notes: string | null
  ownerId: string
  userId: string | null
  createdAt: string
  leases?: Lease[]
}

export interface Lease {
  id: string
  propertyId: string
  property?: Property
  tenantId: string
  tenant?: Tenant
  ownerId: string
  startDate: string
  endDate: string | null
  rentAmount: number
  currency: string
  deposit: number
  paymentDay: number
  status: LeaseStatus
  contractUrl: string | null
  portalToken: string | null
  createdAt: string
  payments?: Payment[]
}

export interface Payment {
  id: string
  amount: number
  currency: string
  month: string
  dueDate: string
  paidAt: string | null
  method: PaymentMethod | null
  status: PaymentStatus
  receiptUrl: string | null
  leaseId: string
  tenantId: string
  tenant?: Tenant
  lease?: { property?: Pick<Property, 'id' | 'name'>; tenant?: Pick<Tenant, 'id' | 'firstName' | 'lastName'> }
  createdAt: string
}

export interface Expense {
  id: string
  type: ExpenseType
  amount: number
  currency: string
  date: string
  description: string | null
  invoiceUrl: string | null
  propertyId: string
  property?: Pick<Property, 'id' | 'name'>
  createdAt: string
}

export interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  conversationId: string
  isRead: boolean
  attachmentUrl: string | null
  createdAt: string
  sender?: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>
}

export interface Conversation {
  id: string
  propertyId: string | null
  lastMessageAt: string | null
  participants: Array<Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>>
  lastMessage?: Message
  unreadCount?: number
  createdAt: string
}

export interface Report {
  id: string
  type: ReportType
  description: string
  reporterId: string
  targetUserId: string | null
  targetPropertyId: string | null
  status: ReportStatus
  adminNote: string | null
  createdAt: string
  updatedAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
