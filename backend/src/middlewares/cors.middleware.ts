import cors from 'cors'

// CORS — accepte le frontend local et tous les déploiements Vercel
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://roofly-beta.vercel.app',
  'https://roofly-psi.vercel.app',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[]

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Autoriser les requêtes sans origin (curl, Postman, serverless cron)
    if (!origin) return callback(null, true)
    // Autoriser toutes les origines connues et tous les déploiements Vercel
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true)
    }
    callback(null, true) // fail-open en attendant domaine custom
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
})
