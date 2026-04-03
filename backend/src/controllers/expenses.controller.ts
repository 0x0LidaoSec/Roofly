import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import type { CreateExpenseInput } from '../schemas/expense.schema'

// GET /api/expenses
export async function getExpenses(req: Request, res: Response): Promise<void> {
  try {
    const propertyId = req.query.propertyId as string | undefined
    const expenses = await prisma.expense.findMany({
      where: {
        property: { ownerId: req.user!.id },
        ...(propertyId ? { propertyId } : {}),
      },
      include: {
        property: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
    })
    res.json(expenses)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des charges' })
  }
}

// POST /api/expenses
export async function createExpense(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as CreateExpenseInput

    const property = await prisma.property.findFirst({
      where: { id: data.propertyId, ownerId: req.user!.id },
    })
    if (!property) {
      res.status(404).json({ error: 'Bien introuvable' })
      return
    }

    const expense = await prisma.expense.create({
      data: { ...data, date: new Date(data.date) },
      include: { property: { select: { id: true, name: true } } },
    })
    res.status(201).json(expense)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la création de la charge' })
  }
}

// DELETE /api/expenses/:id
export async function deleteExpense(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const existing = await prisma.expense.findFirst({
      where: { id, property: { ownerId: req.user!.id } },
    })
    if (!existing) {
      res.status(404).json({ error: 'Charge introuvable' })
      return
    }
    await prisma.expense.delete({ where: { id } })
    res.status(204).send()
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de la charge' })
  }
}
