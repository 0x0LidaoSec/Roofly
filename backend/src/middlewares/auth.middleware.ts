import { Request, Response, NextFunction } from 'express'
import { validateToken } from '../lib/auth'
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
    // Extraire le token du header Authorization: Bearer <token>
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }

    const token = authHeader.slice(7)
    const authUser = await validateToken(token)

    if (!authUser) {
      res.status(401).json({ error: 'Token invalide ou expiré' })
      return
    }

    // Récupérer les données complètes de l'utilisateur depuis la base
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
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
