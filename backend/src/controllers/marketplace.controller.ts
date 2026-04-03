import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { redis } from '../lib/redis'
import type { PropertyType } from '@prisma/client'

const CACHE_TTL = 300 // 5 minutes

// GET /api/marketplace/listings — biens publiés (public)
export async function getListings(req: Request, res: Response): Promise<void> {
  try {
    const country = req.query.country as string | undefined
    const city = req.query.city as string | undefined
    const type = req.query.type as PropertyType | undefined
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined
    const rooms = req.query.rooms ? Number(req.query.rooms) : undefined

    const cacheKey = `marketplace:${JSON.stringify(req.query)}`
    try {
      const cached = await redis.get(cacheKey)
      if (cached) { res.json(cached); return }
    } catch { /* Redis non configuré en local — on ignore le cache */ }

    const listings = await prisma.property.findMany({
      where: {
        isPublished: true,
        status: 'AVAILABLE',
        ...(country ? { country: { contains: country, mode: 'insensitive' as const } } : {}),
        ...(city ? { city: { contains: city, mode: 'insensitive' as const } } : {}),
        ...(type ? { type } : {}),
        ...(minPrice !== undefined ? { rentAmount: { gte: minPrice } } : {}),
        ...(maxPrice !== undefined ? { rentAmount: { lte: maxPrice } } : {}),
        ...(rooms !== undefined ? { rooms: { gte: rooms } } : {}),
      },
      select: {
        id: true,
        name: true,
        type: true,
        address: true,
        city: true,
        country: true,
        rentAmount: true,
        currency: true,
        surface: true,
        rooms: true,
        bathrooms: true,
        description: true,
        photos: true,
        amenities: true,
        publishedAt: true,
        owner: { select: { id: true, firstName: true, lastName: true, ownerType: true } },
      },
      orderBy: { publishedAt: 'desc' },
      take: 50,
    })

    try { await redis.set(cacheKey, listings, { ex: CACHE_TTL }) } catch { /* ignore */ }
    res.json(listings)
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des annonces' })
  }
}

// GET /api/marketplace/listings/:id
export async function getListingById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id
    const listing = await prisma.property.findFirst({
      where: { id, isPublished: true },
      select: {
        id: true,
        name: true,
        type: true,
        address: true,
        city: true,
        country: true,
        rentAmount: true,
        currency: true,
        surface: true,
        rooms: true,
        bathrooms: true,
        description: true,
        photos: true,
        amenities: true,
        publishedAt: true,
        owner: { select: { id: true, firstName: true, lastName: true, ownerType: true } },
      },
    })
    if (!listing) {
      res.status(404).json({ error: 'Annonce introuvable' })
      return
    }
    res.json(listing)
  } catch (_error) {
    res.status(500).json({ error: "Erreur lors de la récupération de l'annonce" })
  }
}
