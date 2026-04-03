import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import type { PaymentStatus } from '@prisma/client'
import type { CreatePaymentInput, UpdatePaymentStatusInput } from '../schemas/payment.schema'

// GET /api/payments — tous les paiements du propriétaire
export async function getPayments(req: Request, res: Response): Promise<void> {
  try {
    const status = req.query.status as PaymentStatus | undefined
    const month = req.query.month as string | undefined
    const leaseId = req.query.leaseId as string | undefined

    const payments = await prisma.payment.findMany({
      where: {
        lease: { ownerId: req.user!.id },
        ...(status ? { status } : {}),
        ...(month ? { month } : {}),
        ...(leaseId ? { leaseId } : {}),
      },
      include: {
        tenant: { select: { id: true, firstName: true, lastName: true } },
        lease: {
          select: {
            id: true,
            property: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { dueDate: 'desc' },
    })
    res.json(payments)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements' })
  }
}

// GET /api/payments/:id
export async function getPaymentById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const payment = await prisma.payment.findFirst({
      where: { id, lease: { ownerId: req.user!.id } },
      include: {
        tenant: true,
        lease: { include: { property: true } },
      },
    })
    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }
    res.json(payment)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du paiement' })
  }
}

// POST /api/payments — enregistrer un paiement
export async function createPayment(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as CreatePaymentInput

    const lease = await prisma.lease.findFirst({
      where: { id: data.leaseId, ownerId: req.user!.id },
    })
    if (!lease) {
      res.status(404).json({ error: 'Contrat introuvable' })
      return
    }

    const existing = await prisma.payment.findFirst({
      where: { leaseId: data.leaseId, month: data.month },
    })
    if (existing) {
      res.status(409).json({ error: `Un paiement existe déjà pour ${data.month}` })
      return
    }

    const payment = await prisma.payment.create({
      data: {
        amount: data.amount,
        currency: data.currency ?? 'XOF',
        month: data.month,
        dueDate: new Date(data.dueDate),
        leaseId: data.leaseId,
        tenantId: data.tenantId,
        ...(data.method ? { method: data.method } : {}),
      },
      include: {
        tenant: { select: { id: true, firstName: true, lastName: true } },
        lease: { include: { property: { select: { id: true, name: true } } } },
      },
    })
    res.status(201).json(payment)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la création du paiement' })
  }
}

// PATCH /api/payments/:id/status
export async function updatePaymentStatus(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.payment.findFirst({
      where: { id, lease: { ownerId: req.user!.id } },
    })
    if (!existing) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }
    const data = req.body as UpdatePaymentStatusInput
    const payment = await prisma.payment.update({
      where: { id },
      data: {
        status: data.status,
        paidAt: data.status === 'PAID' ? (data.paidAt ? new Date(data.paidAt) : new Date()) : null,
        ...(data.method ? { method: data.method } : {}),
      },
    })
    res.json(payment)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du paiement' })
  }
}

// DELETE /api/payments/:id
export async function deletePayment(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.payment.findFirst({
      where: { id, lease: { ownerId: req.user!.id } },
    })
    if (!existing) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }
    await prisma.payment.delete({ where: { id } })
    res.status(204).send()
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du paiement' })
  }
}

// GET /api/payments/stats — dashboard stats
export async function getPaymentStats(req: Request, res: Response): Promise<void> {
  try {
    const ownerId = req.user!.id
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const [totalRevenue, pendingCount, lateCount, recentPayments] = await Promise.all([
      prisma.payment.aggregate({
        where: { lease: { ownerId }, status: 'PAID' },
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
    ])

    res.json({
      totalRevenue: totalRevenue._sum.amount ?? 0,
      pendingCount,
      lateCount,
      currentMonth,
      recentPayments,
    })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' })
  }
}
