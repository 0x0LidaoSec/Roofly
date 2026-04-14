import express from 'express'
import helmet from 'helmet'
import * as Sentry from '@sentry/node'
import { globalRateLimiter } from './middlewares/rateLimiter.middleware'

const app = express()

// ── CORS brut — ABSOLUMENT EN PREMIER, avant tout autre middleware ──
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  const origin = req.headers.origin
  // Reflète l'origine exacte du client (requis avec credentials)
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
  res.setHeader('Access-Control-Max-Age', '86400')

  // Répond immédiatement aux preflight OPTIONS avec 204
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }
  next()
})

// Sécurité HTTP — crossOriginResourcePolicy en cross-origin pour autoriser les appels API
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: false,
  crossOriginEmbedderPolicy: false,
}))

// Parsing JSON
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Rate-limit global (Upstash Redis — compatible serverless)
app.use(globalRateLimiter)

// Route santé
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// --- Routes API ---
import authRoutes from './routes/auth.routes'
import propertiesRoutes from './routes/properties.routes'
import tenantsRoutes from './routes/tenants.routes'
import leasesRoutes from './routes/leases.routes'
import paymentsRoutes from './routes/payments.routes'
import expensesRoutes from './routes/expenses.routes'
import dashboardRoutes from './routes/dashboard.routes'
import tenantSpaceRoutes from './routes/tenant.routes'
import portalRoutes from './routes/portal.routes'
import marketplaceRoutes from './routes/marketplace.routes'
import messagingRoutes from './routes/messaging.routes'
import reportsRoutes from './routes/reports.routes'
import adminRoutes from './routes/admin.routes'
import cronRoutes from './routes/cron.routes'
import uploadRoutes from './routes/upload.routes'
import gatewayRoutes from './routes/gateway.routes'
import notificationRoutes from './routes/notification.routes'
import pdfRoutes from './routes/pdf.routes'

app.use('/api/auth', authRoutes)
app.use('/api/properties', propertiesRoutes)
app.use('/api/tenants', tenantsRoutes)
app.use('/api/leases', leasesRoutes)
app.use('/api/payments', paymentsRoutes)
app.use('/api/expenses', expensesRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/tenant', tenantSpaceRoutes)
app.use('/api/portal', portalRoutes)
app.use('/api/marketplace', marketplaceRoutes)
app.use('/api/messages', messagingRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/cron', cronRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/gateway', gatewayRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/pdf', pdfRoutes)

// Sentry error handler — après toutes les routes
app.use(Sentry.expressErrorHandler())

// Gestionnaire d'erreurs global
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (process.env.NODE_ENV !== 'production') console.error(err)
  res.status(500).json({ error: 'Erreur serveur interne' })
})

export default app
