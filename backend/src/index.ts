// instrument.ts DOIT être le premier import — Sentry doit patcher avant tout
import './instrument'

import 'dotenv/config'
import { createServer } from 'http'
import { Server } from 'socket.io'
import app from './app'

const httpServer = createServer(app)

// Socket.IO — messagerie temps réel
export const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  },
})

// Initialisation des handlers Socket.IO
import('./socket/socket.server').then(({ initSocketServer }) => {
  initSocketServer(io)
})

const PORT = process.env.PORT ?? 3001

httpServer.listen(PORT, () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`🚀 Roofly API démarrée sur http://localhost:${PORT}`)
  }
})
