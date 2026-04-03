// Adapteur Vercel serverless — instrument.ts doit être le premier import
import '../backend/src/instrument'
import app from '../backend/src/app'

export default app
