import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

// GET /api/tenant/lease — bail actif du locataire connecté
export async function getTenantLease(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id

    const tenant = await prisma.tenant.findFirst({ where: { userId } })
    if (!tenant) {
      res.status(404).json({ error: 'Profil locataire introuvable' })
      return
    }

    const lease = await prisma.lease.findFirst({
      where: { tenantId: tenant.id, status: 'ACTIVE' },
      include: {
        property: true,
        payments: { orderBy: { dueDate: 'desc' } },
      },
    })

    res.json({ tenant, lease })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du bail' })
  }
}

// GET /api/tenant/payments — historique paiements du locataire
export async function getTenantPayments(req: Request, res: Response): Promise<void> {
  try {
    const tenant = await prisma.tenant.findFirst({ where: { userId: req.user!.id } })
    if (!tenant) {
      res.status(404).json({ error: 'Profil locataire introuvable' })
      return
    }

    const payments = await prisma.payment.findMany({
      where: { tenantId: tenant.id },
      include: {
        lease: { select: { property: { select: { name: true, address: true } } } },
      },
      orderBy: { dueDate: 'desc' },
    })
    res.json(payments)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements' })
  }
}

// GET /api/portal/:token — accès public par token (sans auth)
export async function getTenantPortal(req: Request, res: Response): Promise<void> {
  try {
    const token = req.params.token
    const lease = await prisma.lease.findUnique({
      where: { portalToken: token },
      include: {
        property: { select: { name: true, address: true, city: true, country: true, photos: true } },
        tenant: { select: { firstName: true, lastName: true, phone: true } },
        payments: { orderBy: { dueDate: 'desc' } },
      },
    })
    if (!lease) {
      res.status(404).json({ error: 'Portail introuvable' })
      return
    }
    res.json(lease)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du portail' })
  }
}
