import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { sendTelegramNotification } from '../lib/telegram'

// Vérification du secret cron
function verifyCronSecret(req: Request, res: Response): boolean {
  const authHeader = req.headers.authorization
  const secret = process.env.CRON_SECRET
  if (!secret || authHeader !== `Bearer ${secret}`) {
    res.status(401).json({ error: 'Non autorisé' })
    return false
  }
  return true
}

// POST /api/cron/payment-reminders — relances de paiement (7h quotidien)
export async function paymentReminders(req: Request, res: Response): Promise<void> {
  if (!verifyCronSecret(req, res)) return

  try {
    const now = new Date()
    const in3Days = new Date(now)
    in3Days.setDate(in3Days.getDate() + 3)

    // J-3 : paiements qui arrivent dans 3 jours
    const upcoming = await prisma.payment.findMany({
      where: {
        status: 'PENDING',
        dueDate: {
          gte: now,
          lte: in3Days,
        },
      },
      include: {
        tenant: true,
        lease: { include: { property: { select: { name: true } } } },
      },
    })

    // Marquer comme LATE les paiements dépassés
    const lateResult = await prisma.payment.updateMany({
      where: { status: 'PENDING', dueDate: { lt: now } },
      data: { status: 'LATE' },
    })

    const in7DaysAgo = new Date(now)
    in7DaysAgo.setDate(in7DaysAgo.getDate() - 7)

    // J+7 : paiements en retard depuis 7 jours
    const veryLate = await prisma.payment.findMany({
      where: {
        status: 'LATE',
        dueDate: { lte: in7DaysAgo },
      },
      include: {
        tenant: true,
        lease: { include: { property: { select: { name: true } } } },
      },
    })

    await sendTelegramNotification(
      `📊 *Cron: Relances paiement*\nJ-3: ${upcoming.length} rappels\nMis en retard: ${lateResult.count}\nJ+7: ${veryLate.length} très en retard`,
    )

    res.json({
      upcomingReminders: upcoming.length,
      markedLate: lateResult.count,
      severelyLate: veryLate.length,
    })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur cron paiements' })
  }
}

// POST /api/cron/trial-expiry-check — vérification expiration trials (8h quotidien)
export async function trialExpiryCheck(req: Request, res: Response): Promise<void> {
  if (!verifyCronSecret(req, res)) return

  try {
    const now = new Date()
    const in3Days = new Date(now)
    in3Days.setDate(in3Days.getDate() + 3)

    // Trials qui expirent dans 3 jours
    const expiringSoon = await prisma.user.findMany({
      where: {
        trialPlan: { not: null },
        trialEndsAt: { gte: now, lte: in3Days },
      },
      select: { id: true, email: true, firstName: true, trialPlan: true, trialEndsAt: true },
    })

    // Trials expirés — réinitialiser
    const expired = await prisma.user.findMany({
      where: {
        trialPlan: { not: null },
        trialEndsAt: { lt: now },
      },
      select: { id: true, email: true, firstName: true, plan: true, trialPlan: true },
    })

    // Réinitialiser les trials expirés
    if (expired.length > 0) {
      await prisma.user.updateMany({
        where: { id: { in: expired.map((u) => u.id) } },
        data: { trialPlan: null, trialStartedAt: null, trialEndsAt: null },
      })

      // Créer les entrées PlanHistory
      await prisma.planHistory.createMany({
        data: expired.map((u) => ({
          userId: u.id,
          previousPlan: u.trialPlan!,
          newPlan: u.plan,
          changeType: 'TRIAL_ENDED' as const,
        })),
      })
    }

    await sendTelegramNotification(
      `⏰ *Cron: Trials*\nExpirent bientôt: ${expiringSoon.length}\nExpirés et réinitialisés: ${expired.length}`,
    )

    res.json({
      expiringSoon: expiringSoon.length,
      expired: expired.length,
    })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur cron trials' })
  }
}
