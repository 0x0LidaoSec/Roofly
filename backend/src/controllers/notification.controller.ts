/**
 * Contrôleur de notifications in-app
 */
import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

// GET /api/notifications — notifications de l'utilisateur
export async function getNotifications(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id
    const limit = Math.min(Number(req.query.limit) || 20, 50)
    const cursor = req.query.cursor as string | undefined

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    })

    const hasMore = notifications.length > limit
    if (hasMore) notifications.pop()

    res.json({
      notifications,
      hasMore,
      nextCursor: hasMore ? notifications[notifications.length - 1]?.id : null,
    })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des notifications' })
  }
}

// GET /api/notifications/unread-count
export async function getUnreadCount(req: Request, res: Response): Promise<void> {
  try {
    const count = await prisma.notification.count({
      where: { userId: req.user!.id, isRead: false },
    })
    res.json({ count })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur' })
  }
}

// PATCH /api/notifications/:id/read
export async function markAsRead(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params
    const notification = await prisma.notification.findFirst({
      where: { id, userId: req.user!.id },
    })
    if (!notification) {
      res.status(404).json({ error: 'Notification introuvable' })
      return
    }
    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    })
    res.json({ success: true })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour' })
  }
}

// POST /api/notifications/read-all
export async function markAllAsRead(req: Request, res: Response): Promise<void> {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    })
    res.json({ success: true })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour' })
  }
}
