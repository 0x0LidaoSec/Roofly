import { Request, Response, NextFunction } from 'express'
import { auth } from '../lib/auth'
import { prisma } from '../lib/prisma'

// Extension du type Request pour y attacher l'utilisateur
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        firstName: string
        lastName: string
        role: string
        plan: string
        trialPlan: string | null
        trialEndsAt: Date | null
        isActive: boolean
        country: string
        currency: string
      }
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers })

    if (!session?.user) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }

    // Récupérer les données complètes de l'utilisateur depuis la base
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        plan: true,
        trialPlan: true,
        trialEndsAt: true,
        isActive: true,
        country: true,
        currency: true,
      },
    })

    if (!user) {
      res.status(401).json({ error: 'Utilisateur introuvable' })
      return
    }

    if (!user.isActive) {
      res.status(403).json({ error: 'Compte suspendu. Contactez le support.' })
      return
    }

    req.user = user
    next()
  } catch (_error) {
    res.status(401).json({ error: 'Session invalide' })
  }
}
