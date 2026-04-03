import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

// GET /api/dashboard — stats globales pour le dashboard owner
export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  try {
    const ownerId = req.user!.id
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    // Calcul du mois précédent pour la comparaison
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`

    const [
      totalProperties,
      rentedProperties,
      totalTenants,
      currentRevenue,
      prevRevenue,
      pendingPayments,
      latePayments,
      recentPayments,
      revenueByMonth,
    ] = await Promise.all([
      prisma.property.count({ where: { ownerId } }),
      prisma.property.count({ where: { ownerId, status: 'RENTED' } }),
      prisma.tenant.count({ where: { ownerId } }),
      prisma.payment.aggregate({
        where: { lease: { ownerId }, status: 'PAID', month: currentMonth },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { lease: { ownerId }, status: 'PAID', month: prevMonth },
        _sum: { amount: true },
      }),
      prisma.payment.count({ where: { lease: { ownerId }, status: 'PENDING' } }),
      prisma.payment.count({ where: { lease: { ownerId }, status: 'LATE' } }),
      prisma.payment.findMany({
        where: { lease: { ownerId } },
        include: {
          tenant: { select: { firstName: true, lastName: true } },
          lease: { select: { property: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // Revenus des 6 derniers mois
      prisma.payment.groupBy({
        by: ['month'],
        where: {
          lease: { ownerId },
          status: 'PAID',
          month: { gte: `${now.getFullYear() - 1}-${String(now.getMonth() + 1).padStart(2, '0')}` },
        },
        _sum: { amount: true },
        orderBy: { month: 'asc' },
        take: 6,
      }),
    ])

    const occupancyRate = totalProperties > 0 ? Math.round((rentedProperties / totalProperties) * 100) : 0
    const revenueGrowth =
      prevRevenue._sum.amount && prevRevenue._sum.amount > 0
        ? Math.round(
            (((currentRevenue._sum.amount ?? 0) - prevRevenue._sum.amount) / prevRevenue._sum.amount) * 100,
          )
        : 0

    res.json({
      properties: { total: totalProperties, rented: rentedProperties, occupancyRate },
      tenants: { total: totalTenants },
      revenue: {
        current: currentRevenue._sum.amount ?? 0,
        previous: prevRevenue._sum.amount ?? 0,
        growth: revenueGrowth,
      },
      payments: { pending: pendingPayments, late: latePayments },
      recentPayments,
      revenueChart: revenueByMonth.map((r) => ({
        month: r.month,
        amount: r._sum.amount ?? 0,
      })),
    })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du dashboard' })
  }
}
