import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { randomUUID } from 'crypto'
import type { CreateLeaseInput, UpdateLeaseInput } from '../schemas/lease.schema'

// GET /api/leases
export async function getLeases(req: Request, res: Response): Promise<void> {
  try {
    const leases = await prisma.lease.findMany({
      where: { ownerId: req.user!.id },
      include: {
        property: { select: { id: true, name: true, address: true, city: true } },
        tenant: { select: { id: true, firstName: true, lastName: true, phone: true } },
        _count: { select: { payments: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json(leases)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des contrats' })
  }
}

// GET /api/leases/:id
export async function getLeaseById(req: Request, res: Response): Promise<void> {
  try {
    const lease = await prisma.lease.findFirst({
      where: { id: req.params.id, ownerId: req.user!.id },
      include: {
        property: true,
        tenant: true,
        payments: { orderBy: { dueDate: 'desc' } },
      },
    })
    if (!lease) {
      res.status(404).json({ error: 'Contrat introuvable' })
      return
    }
    res.json(lease)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du contrat' })
  }
}

// POST /api/leases
export async function createLease(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as CreateLeaseInput
    const user = req.user!

    // Vérifier que le bien appartient au propriétaire
    const property = await prisma.property.findFirst({
      where: { id: data.propertyId, ownerId: user.id },
    })
    if (!property) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }

    // Vérifier que le locataire appartient au propriétaire
    const tenant = await prisma.tenant.findFirst({
      where: { id: data.tenantId, ownerId: user.id },
    })
    if (!tenant) {
      res.status(404).json({ error: 'Locataire introuvable' })
      return
    }

    // Vérifier qu'il n'y a pas de bail actif sur ce bien
    const existingLease = await prisma.lease.findFirst({
      where: { propertyId: data.propertyId, status: 'ACTIVE' },
    })
    if (existingLease) {
      res.status(409).json({ error: 'Ce bien a déjà un bail actif' })
      return
    }

    const lease = await prisma.lease.create({
      data: {
        ...data,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        ownerId: user.id,
        portalToken: randomUUID(), // token unique pour le portail locataire
      },
      include: { property: true, tenant: true },
    })

    // Mettre à jour le statut du bien
    await prisma.property.update({
      where: { id: data.propertyId },
      data: { status: 'RENTED' },
    })

    res.status(201).json(lease)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la création du contrat' })
  }
}

// PATCH /api/leases/:id
export async function updateLease(req: Request, res: Response): Promise<void> {
  try {
    const existing = await prisma.lease.findFirst({
      where: { id: req.params.id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Contrat introuvable' })
      return
    }
    const data = req.body as UpdateLeaseInput
    const lease = await prisma.lease.update({
      where: { id: req.params.id },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
      include: { property: true, tenant: true },
    })

    // Si le bail est terminé, libérer le bien
    if (data.status && data.status !== 'ACTIVE') {
      await prisma.property.update({
        where: { id: existing.propertyId },
        data: { status: 'AVAILABLE' },
      })
    }

    res.json(lease)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du contrat' })
  }
}

// DELETE /api/leases/:id
export async function deleteLease(req: Request, res: Response): Promise<void> {
  try {
    const existing = await prisma.lease.findFirst({
      where: { id: req.params.id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Contrat introuvable' })
      return
    }
    await prisma.lease.delete({ where: { id: req.params.id } })
    // Libérer le bien si plus de bail actif
    const remaining = await prisma.lease.count({
      where: { propertyId: existing.propertyId, status: 'ACTIVE' },
    })
    if (remaining === 0) {
      await prisma.property.update({
        where: { id: existing.propertyId },
        data: { status: 'AVAILABLE' },
      })
    }
    res.status(204).send()
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du contrat' })
  }
}
