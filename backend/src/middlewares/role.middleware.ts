import { Request, Response, NextFunction } from 'express'

// Vérifie que l'utilisateur possède l'un des rôles requis
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Accès refusé — permissions insuffisantes' })
      return
    }

    next()
  }
}
