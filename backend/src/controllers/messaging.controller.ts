import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import type { CreateConversationInput, SendMessageInput } from '../schemas/message.schema'

// GET /api/messages/conversations — liste des conversations
export async function getConversations(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: { some: { userId } },
      },
      include: {
        participants: {
          include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    })

    // Compter les messages non lus par conversation
    const unreadCounts = await Promise.all(
      conversations.map((c) =>
        prisma.message.count({
          where: { conversationId: c.id, receiverId: userId, isRead: false },
        }),
      ),
    )

    const result = conversations.map((c, i) => ({
      ...c,
      unreadCount: unreadCounts[i],
    }))

    res.json(result)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des conversations' })
  }
}

// GET /api/messages/conversations/:id — messages d'une conversation
export async function getMessages(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id

    // Vérifier que l'utilisateur est participant
    const participant = await prisma.conversationParticipant.findUnique({
      where: { userId_conversationId: { userId, conversationId: req.params.id } },
    })
    if (!participant) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: req.params.id },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
    })

    // Marquer les messages comme lus
    await prisma.message.updateMany({
      where: { conversationId: req.params.id, receiverId: userId, isRead: false },
      data: { isRead: true },
    })

    res.json(messages)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des messages' })
  }
}

// POST /api/messages/conversations — créer une conversation
export async function createConversation(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id
    const data = req.body as CreateConversationInput

    if (data.receiverId === userId) {
      res.status(400).json({ error: 'Impossible de créer une conversation avec soi-même' })
      return
    }

    // Vérifier que le destinataire existe
    const receiver = await prisma.user.findUnique({ where: { id: data.receiverId } })
    if (!receiver) {
      res.status(404).json({ error: 'Destinataire introuvable' })
      return
    }

    // Vérifier si une conversation existe déjà entre ces deux utilisateurs
    const existing = await prisma.conversation.findFirst({
      where: {
        participants: { every: { userId: { in: [userId, data.receiverId] } } },
        ...(data.propertyId ? { propertyId: data.propertyId } : {}),
      },
      include: { participants: true },
    })

    if (existing && existing.participants.length === 2) {
      // Ajouter le message initial à la conversation existante
      const message = await prisma.message.create({
        data: {
          content: data.initialMessage,
          senderId: userId,
          receiverId: data.receiverId,
          conversationId: existing.id,
        },
      })
      await prisma.conversation.update({
        where: { id: existing.id },
        data: { lastMessageAt: new Date() },
      })
      res.status(201).json({ conversationId: existing.id, message })
      return
    }

    // Créer une nouvelle conversation
    const conversation = await prisma.conversation.create({
      data: {
        propertyId: data.propertyId,
        lastMessageAt: new Date(),
        participants: {
          create: [{ userId }, { userId: data.receiverId }],
        },
        messages: {
          create: {
            content: data.initialMessage,
            senderId: userId,
            receiverId: data.receiverId,
          },
        },
      },
    })

    res.status(201).json({ conversationId: conversation.id })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la création de la conversation' })
  }
}

// POST /api/messages/conversations/:id/messages — envoyer un message
export async function sendMessage(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id

    const participant = await prisma.conversationParticipant.findUnique({
      where: { userId_conversationId: { userId, conversationId: req.params.id } },
    })
    if (!participant) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }

    // Trouver le destinataire (l'autre participant)
    const otherParticipant = await prisma.conversationParticipant.findFirst({
      where: { conversationId: req.params.id, userId: { not: userId } },
    })
    if (!otherParticipant) {
      res.status(404).json({ error: 'Destinataire introuvable' })
      return
    }

    const data = req.body as SendMessageInput
    const message = await prisma.message.create({
      data: {
        content: data.content,
        senderId: userId,
        receiverId: otherParticipant.userId,
        conversationId: req.params.id,
        attachmentUrl: data.attachmentUrl,
      },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
    })

    await prisma.conversation.update({
      where: { id: req.params.id },
      data: { lastMessageAt: new Date() },
    })

    res.status(201).json(message)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de l\'envoi du message' })
  }
}
