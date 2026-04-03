// Adapteur Vercel serverless — instrument.ts doit être le premier import
import '../src/instrument'
import 'dotenv/config'
import app from '../src/app'

export default app
