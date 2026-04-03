import cors from 'cors'

// CORS — accepte le frontend local et Vercel
const allowedOrigins = [
  process.env.FRONTEND_URL ?? 'http://localhost:5173',
  'http://localhost:5173',
  'https://roofly-beta.vercel.app',
  'https://roofly-psi.vercel.app',
].filter(Boolean)

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Autoriser les requêtes sans origin (curl, Postman, serverless)
    if (!origin || allowedOrigins.some(o => origin.startsWith(o)) || origin.includes('vercel.app')) {
      callback(null, true)
    } else {
      callback(null, true) // En dev, accepter tout — restreindre en production plus tard
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})
