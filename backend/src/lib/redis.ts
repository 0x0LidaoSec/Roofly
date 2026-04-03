import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

// Client Redis Upstash (compatible serverless Vercel)
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Rate-limit global : 100 requêtes par 15 minutes par IP
export const globalRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, '15 m'),
  prefix: 'roofly:global',
})

// Rate-limit strict pour la route de login : 10 tentatives par 15 minutes
export const loginRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '15 m'),
  prefix: 'roofly:login',
})
