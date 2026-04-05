import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { redis } from '../lib/redis'
import { sendTelegramNotification } from '../lib/telegram'
import type { Role, Plan, PaymentStatus } from '@prisma/client'
import type {
  UpdateUserRoleInput,
  UpdateUserPlanInput,
  ActivateTrialInput,
  UpdateReportStatusInput,
} from '../schemas/admin.schema'

const CACHE_TTL = 300 // 5 minutes

// GET /api/admin/stats
export async function getAdminStats(_req: Request, res: Response): Promise<void> {
  try {
    const cached = await redis.get('roofly:admin:stats')
    if (cached) { res.json(cached); return }

    const [totalUsers, totalOwners, totalTenants, totalProperties, totalRevenue, activeSubscriptions, pendingReports, newUsersThisMonth] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'OWNER' } }),
      prisma.user.count({ where: { role: 'TENANT' } }),
      prisma.property.count(),
      prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
      prisma.user.count({ where: { plan: { not: 'FREE' } } }),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } } }),
    ])

    const result = {
      totalUsers,
      totalOwners,
      totalTenants,
      totalProperties,
      totalRevenue: totalRevenue._sum.amount ?? 0,
      activeSubscriptions,
      pendingReports,
      newUsersThisMonth,
    }
    await redis.set('roofly:admin:stats', JSON.stringify(result), { ex: CACHE_TTL })
    res.json(result)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' })
  }
}

// GET /api/admin/analytics
export async function getAnalytics(_req: Request, res: Response): Promise<void> {
  try {
    const cached = await redis.get('roofly:admin:analytics')
    if (cached) { res.json(cached); return }

    const now = new Date()
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

    // Revenus mensuels (6 derniers mois)
    const payments = await prisma.payment.findMany({
      where: { status: 'PAID', paidAt: { gte: sixMonthsAgo } },
      select: { amount: true, paidAt: true },
    })

    const monthLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
    const revenueByMonth: Array<{ month: string; amount: number }> = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = monthLabels[d.getMonth()]
      const total = payments
        .filter((p) => p.paidAt && p.paidAt.getMonth() === d.getMonth() && p.paidAt.getFullYear() === d.getFullYear())
        .reduce((s, p) => s + p.amount, 0)
      revenueByMonth.push({ month: label, amount: total })
    }

    // Inscriptions mensuelles (6 derniers mois)
    const users = await prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    })

    const usersByMonth: Array<{ month: string; count: number }> = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = monthLabels[d.getMonth()]
      const count = users.filter((u) => u.createdAt.getMonth() === d.getMonth() && u.createdAt.getFullYear() === d.getFullYear()).length
      usersByMonth.push({ month: label, count })
    }

    // Répartition des plans
    const planCounts = await prisma.user.groupBy({ by: ['plan'], _count: true })
    const planDistribution = planCounts.map((p) => ({ plan: p.plan, count: p._count }))

    const result = { revenueByMonth, usersByMonth, planDistribution }
    await redis.set('roofly:admin:analytics', JSON.stringify(result), { ex: CACHE_TTL })
    res.json(result)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des analytics' })
  }
}

// GET /api/admin/users
export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const role = req.query.role as Role | undefined
    const plan = req.query.plan as Plan | undefined
    const search = req.query.search as string | undefined
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const skip = (page - 1) * limit

    const where = {
      ...(role ? { role } : {}),
      ...(plan ? { plan } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' as const } },
              { firstName: { contains: search, mode: 'insensitive' as const } },
              { lastName: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          plan: true,
          trialPlan: true,
          trialEndsAt: true,
          isActive: true,
          country: true,
          createdAt: true,
          _count: { select: { properties: true, tenants: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ])

    res.json({ users, total, page, limit })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' })
  }
}

// GET /api/admin/users/:id
export async function getUserById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        properties: { select: { id: true, name: true, status: true, rentAmount: true } },
        planHistory: { orderBy: { createdAt: 'desc' }, take: 10 },
        _count: { select: { properties: true, tenants: true, leases: true } },
      },
    })
    if (!user) {
      res.status(404).json({ error: 'Utilisateur introuvable' })
      return
    }
    res.json(user)
  } catch (_error) {
    res.status(500).json({ error: "Erreur lors de la récupération de l'utilisateur" })
  }
}

// PATCH /api/admin/users/:id/role
export async function updateUserRole(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const data = req.body as UpdateUserRoleInput
    const user = await prisma.user.update({
      where: { id },
      data: { role: data.role },
      select: { id: true, email: true, role: true },
    })
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_ROLE',
        actorId: req.user!.id,
        targetId: id,
        targetType: 'User',
        metadata: { newRole: data.role },
      },
    })
    res.json(user)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du rôle' })
  }
}

// PATCH /api/admin/users/:id/plan
export async function updateUserPlan(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const data = req.body as UpdateUserPlanInput
    const current = await prisma.user.findUnique({ where: { id }, select: { plan: true } })
    if (!current) {
      res.status(404).json({ error: 'Utilisateur introuvable' })
      return
    }

    const isUpgrade = data.plan > current.plan
    const [user] = await prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: { plan: data.plan, planSource: 'ADMIN_GRANTED' },
        select: { id: true, email: true, plan: true },
      }),
      prisma.planHistory.create({
        data: {
          userId: id,
          previousPlan: current.plan,
          newPlan: data.plan,
          changeType: isUpgrade ? 'UPGRADED' : 'DOWNGRADED',
          adminId: req.user!.id,
          note: data.note,
        },
      }),
      prisma.auditLog.create({
        data: {
          action: 'UPDATE_PLAN',
          actorId: req.user!.id,
          targetId: id,
          targetType: 'User',
          metadata: { previousPlan: current.plan, newPlan: data.plan, note: data.note },
        },
      }),
    ])

    res.json(user)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du plan' })
  }
}

// POST /api/admin/users/:id/trial
export async function activateTrial(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const data = req.body as ActivateTrialInput
    const current = await prisma.user.findUnique({
      where: { id },
      select: { plan: true, trialUsedPlans: true },
    })
    if (!current) {
      res.status(404).json({ error: 'Utilisateur introuvable' })
      return
    }

    if (!data.forceOverride && current.trialUsedPlans.includes(data.trialPlan)) {
      res.status(409).json({ error: `L'utilisateur a déjà utilisé le trial ${data.trialPlan}` })
      return
    }

    const trialEndsAt = new Date()
    trialEndsAt.setDate(trialEndsAt.getDate() + data.trialDays)

    await prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: {
          trialPlan: data.trialPlan,
          trialStartedAt: new Date(),
          trialEndsAt,
          trialUsedPlans: { push: data.trialPlan },
          planSource: 'TRIAL',
        },
      }),
      prisma.planHistory.create({
        data: {
          userId: id,
          previousPlan: current.plan,
          newPlan: data.trialPlan,
          changeType: 'TRIAL_STARTED',
          adminId: req.user!.id,
          trialDays: data.trialDays,
          note: data.note,
        },
      }),
      prisma.auditLog.create({
        data: {
          action: 'TRIAL_ACTIVATED',
          actorId: req.user!.id,
          targetId: id,
          targetType: 'User',
          metadata: { trialPlan: data.trialPlan, trialDays: data.trialDays, note: data.note },
        },
      }),
    ])

    await sendTelegramNotification(
      `🎁 *Trial activé*\nPlan: ${data.trialPlan} (${data.trialDays}j)\nPar: ${req.user!.firstName} ${req.user!.lastName}`,
    )

    res.json({ message: `Trial ${data.trialPlan} activé pour ${data.trialDays} jours` })
  } catch (_error) {
    res.status(500).json({ error: "Erreur lors de l'activation du trial" })
  }
}

// DELETE /api/admin/users/:id/trial
export async function revokeTrial(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const current = await prisma.user.findUnique({
      where: { id },
      select: { plan: true, trialPlan: true },
    })
    if (!current || !current.trialPlan) {
      res.status(404).json({ error: 'Aucun trial actif' })
      return
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: { trialPlan: null, trialStartedAt: null, trialEndsAt: null },
      }),
      prisma.planHistory.create({
        data: {
          userId: id,
          previousPlan: current.trialPlan,
          newPlan: current.plan,
          changeType: 'ADMIN_REVOKED',
          adminId: req.user!.id,
        },
      }),
      prisma.auditLog.create({
        data: {
          action: 'TRIAL_REVOKED',
          actorId: req.user!.id,
          targetId: id,
          targetType: 'User',
        },
      }),
    ])

    res.json({ message: 'Trial révoqué' })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la révocation du trial' })
  }
}

// PATCH /api/admin/users/:id/active
export async function toggleUserActive(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const current = await prisma.user.findUnique({ where: { id }, select: { isActive: true } })
    if (!current) {
      res.status(404).json({ error: 'Utilisateur introuvable' })
      return
    }
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: !current.isActive },
      select: { id: true, isActive: true },
    })
    await prisma.auditLog.create({
      data: {
        action: user.isActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
        actorId: req.user!.id,
        targetId: id,
        targetType: 'User',
      },
    })
    res.json(user)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' })
  }
}

// GET /api/admin/properties
export async function getAllProperties(_req: Request, res: Response): Promise<void> {
  try {
    const properties = await prisma.property.findMany({
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { leases: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    res.json(properties)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des biens' })
  }
}

// GET /api/admin/payments
export async function getAllPayments(req: Request, res: Response): Promise<void> {
  try {
    const status = req.query.status as PaymentStatus | undefined
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 20)
    const skip = (page - 1) * limit

    const where = status ? { status } : {}

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          tenant: { select: { firstName: true, lastName: true } },
          lease: { include: { property: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ])

    res.json({ payments, total })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements' })
  }
}

// GET /api/admin/reports
export async function getAllReports(_req: Request, res: Response): Promise<void> {
  try {
    const reports = await prisma.report.findMany({
      include: {
        reporter: { select: { id: true, firstName: true, lastName: true, email: true } },
        targetUser: { select: { id: true, firstName: true, lastName: true } },
        targetProperty: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json(reports)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des signalements' })
  }
}

// PATCH /api/admin/reports/:id
export async function updateReport(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const data = req.body as UpdateReportStatusInput
    const report = await prisma.report.update({
      where: { id },
      data: { status: data.status, adminNote: data.adminNote },
    })
    res.json(report)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du signalement' })
  }
}

// GET /api/admin/subscriptions
export async function getSubscriptions(_req: Request, res: Response): Promise<void> {
  try {
    const subscriptions = await prisma.planHistory.findMany({
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    res.json(subscriptions)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des abonnements' })
  }
}
