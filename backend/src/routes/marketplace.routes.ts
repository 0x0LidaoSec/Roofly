import { Router } from 'express'
import { getListings, getListingById } from '../controllers/marketplace.controller'

const router = Router()

// Routes publiques — pas d'auth requise
router.get('/listings', getListings)
router.get('/listings/:id', getListingById)

export default router
