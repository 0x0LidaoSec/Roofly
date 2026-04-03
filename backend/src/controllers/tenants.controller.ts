import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import type { CreateTenantInput, UpdateTenantInput } from '../schemas/tenant.schema'

// GET /api/tenants
export async function getTenants(req: Request, res: Response): Promise<void> {
  try {
    const tenants = await prisma.tenant.findMany({
      where: { ownerId: req.user!.id },
      include: {
        leases: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            propertyId: true,
            property: { select: { name: true } },
            rentAmount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json(tenants)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des locataires' })
  }
}

// GET /api/tenants/:id
export async function getTenantById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const tenant = await prisma.tenant.findFirst({
      where: { id, ownerId: req.user!.id },
      include: {
        leases: {
          include: {
            property: { select: { id: true, name: true, address: true } },
            payments: { orderBy: { dueDate: 'desc' } },
          },
        },
      },
    })
    if (!tenant) {
      res.status(404).json({ error: 'Locataire introuvable' })
      return
    }
    res.json(tenant)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du locataire' })
  }
}

// POST /api/tenants
export async function createTenant(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as CreateTenantInput
    const tenant = await prisma.tenant.create({
      data: { ...data, ownerId: req.user!.id },
    })
    res.status(201).json(tenant)
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === 'P2002') {
      res.status(409).json({ error: 'Ce numéro de téléphone est déjà enregistré' })
      return
    }
    res.status(500).json({ error: 'Erreur lors de la création du locataire' })
  }
}

// PATCH /api/tenants/:id
export async function updateTenant(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.tenant.findFirst({
      where: { id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Locataire introuvable' })
      return
    }
    const data = req.body as UpdateTenantInput
    const tenant = await prisma.tenant.update({ where: { id }, data })
    res.json(tenant)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du locataire' })
  }
}

// DELETE /api/tenants/:id
export async function deleteTenant(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.tenant.findFirst({
      where: { id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Locataire introuvable' })
      return
    }
    const activeLease = await prisma.lease.findFirst({
      where: { tenantId: id, status: 'ACTIVE' },
    })
    if (activeLease) {
      res.status(409).json({ error: 'Impossible de supprimer un locataire avec un bail actif' })
      return
    }
    await prisma.tenant.delete({ where: { id } })
    res.status(204).send()
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du locataire' })
  }
}
