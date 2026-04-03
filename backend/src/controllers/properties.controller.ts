import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { getEffectivePlan, PLAN_LIMITS, PlanKey } from '../lib/plans'
import type { CreatePropertyInput, UpdatePropertyInput } from '../schemas/property.schema'

// GET /api/properties — liste des biens du propriétaire connecté
export async function getProperties(req: Request, res: Response): Promise<void> {
  try {
    const properties = await prisma.property.findMany({
      where: { ownerId: req.user!.id },
      include: {
        leases: {
          where: { status: 'ACTIVE' },
          select: { id: true, tenantId: true, rentAmount: true },
        },
        _count: { select: { leases: true, expenses: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json(properties)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des biens' })
  }
}

// GET /api/properties/:id
export async function getPropertyById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const property = await prisma.property.findFirst({
      where: { id, ownerId: req.user!.id },
      include: {
        leases: {
          include: { tenant: true, payments: { orderBy: { dueDate: 'desc' }, take: 6 } },
        },
        expenses: { orderBy: { date: 'desc' } },
      },
    })
    if (!property) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }
    res.json(property)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du bien' })
  }
}

// POST /api/properties — créer un bien (vérifie la limite de plan)
export async function createProperty(req: Request, res: Response): Promise<void> {
  try {
    const user = req.user!
    const effectivePlan = getEffectivePlan({
      plan: user.plan as PlanKey,
      trialPlan: user.trialPlan as PlanKey | null,
      trialEndsAt: user.trialEndsAt,
    })
    const limit = PLAN_LIMITS[effectivePlan].maxProperties

    const count = await prisma.property.count({ where: { ownerId: user.id } })
    if (count >= limit) {
      res.status(403).json({
        error: `Limite de ${limit} bien(s) atteinte pour le plan ${effectivePlan}`,
        requiredPlan: effectivePlan === 'FREE' ? 'STARTER' : effectivePlan === 'STARTER' ? 'PRO' : 'BUSINESS',
      })
      return
    }

    const data = req.body as CreatePropertyInput
    const property = await prisma.property.create({
      data: { ...data, ownerId: user.id },
    })
    res.status(201).json(property)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la création du bien' })
  }
}

// PATCH /api/properties/:id
export async function updateProperty(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.property.findFirst({
      where: { id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }
    const data = req.body as UpdatePropertyInput
    const property = await prisma.property.update({ where: { id }, data })
    res.json(property)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du bien' })
  }
}

// DELETE /api/properties/:id
export async function deleteProperty(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.property.findFirst({
      where: { id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }
    await prisma.property.delete({ where: { id } })
    res.status(204).send()
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du bien' })
  }
}

// PATCH /api/properties/:id/publish
export async function togglePublish(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.property.findFirst({
      where: { id, ownerId: req.user!.id },
    })
    if (!existing) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }
    const isPublished = !existing.isPublished
    const property = await prisma.property.update({
      where: { id },
      data: { isPublished, publishedAt: isPublished ? new Date() : null },
    })
    res.json(property)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la publication' })
  }
}
