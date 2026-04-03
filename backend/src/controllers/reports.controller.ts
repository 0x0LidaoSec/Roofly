import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { sendTelegramNotification } from '../lib/telegram'
import type { CreateReportInput } from '../schemas/report.schema'

// POST /api/reports — soumettre un signalement
export async function createReport(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as CreateReportInput
    const user = req.user!

    const report = await prisma.report.create({
      data: {
        ...data,
        reporterId: user.id,
      },
    })

    // Notification Telegram admin
    await sendTelegramNotification(
      `🚨 *Nouveau signalement*\nType: ${data.type}\nDe: ${user.firstName} ${user.lastName}\nDescription: ${data.description.substring(0, 200)}`,
    )

    res.status(201).json({ id: report.id, message: 'Signalement envoyé' })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors du signalement' })
  }
}

// GET /api/reports — mes signalements
export async function getMyReports(req: Request, res: Response): Promise<void> {
  try {
    const reports = await prisma.report.findMany({
      where: { reporterId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    })
    res.json(reports)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des signalements' })
  }
}
