import { Request, Response, NextFunction } from 'express'

// Vérifie le secret CRON pour protéger les endpoints de tâches planifiées
export function requireCronSecret(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    res.status(401).json({ error: 'Non autorisé' })
    return
  }

  next()
}
