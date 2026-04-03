import { Request, Response, NextFunction } from 'express'
import { globalRatelimit, loginRatelimit } from '../lib/redis'

// Extrait l'IP réelle derrière un proxy (Vercel)
function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim()
  return req.socket.remoteAddress ?? 'unknown'
}

// Rate-limit global : 100 req / 15 min par IP
export async function globalRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ip = getClientIp(req)
    const { success, limit, remaining, reset } = await globalRatelimit.limit(ip)

    res.setHeader('X-RateLimit-Limit', limit)
    res.setHeader('X-RateLimit-Remaining', remaining)
    res.setHeader('X-RateLimit-Reset', reset)

    if (!success) {
      res.status(429).json({ error: 'Trop de requêtes. Réessayez dans quelques minutes.' })
      return
    }
    next()
  } catch (_error) {
    // En cas d'erreur Redis, on laisse passer (fail open)
    next()
  }
}

// Rate-limit strict pour /auth/login : 10 tentatives / 15 min par IP
export async function loginRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ip = getClientIp(req)
    const { success } = await loginRatelimit.limit(ip)

    if (!success) {
      res.status(429).json({
        error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.',
      })
      return
    }
    next()
  } catch (_error) {
    next()
  }
}
