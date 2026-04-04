import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { createAuthUser, deleteAuthUser, validateToken } from '../lib/auth'
import { resend, FROM_EMAIL } from '../lib/resend'
import { sendTelegramNotification, formatTelegramDate, formatTelegramTime } from '../lib/telegram'
import { createElement } from 'react'
import { WelcomeEmail } from '../emails/WelcomeEmail'
import type { RegisterInput } from '../schemas/auth.schema'

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'

/**
 * Inscription — crée l'utilisateur dans Supabase Auth puis dans Prisma
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as RegisterInput

    // Vérifier si l'email est déjà utilisé dans Prisma
    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) {
      res.status(409).json({ error: 'Un compte avec cet email existe déjà' })
      return
    }

    // Créer l'utilisateur dans Supabase Auth
    const { data: authData, error: authError } = await createAuthUser(
      body.email,
      body.password,
      {
        firstName: body.firstName,
        lastName: body.lastName,
        role: body.role,
      },
    )

    if (authError || !authData.user) {
      console.error('[Register] Supabase Auth error:', authError)
      res.status(500).json({ error: authError?.message ?? 'Erreur lors de la création du compte' })
      return
    }

    // Créer l'utilisateur dans Prisma avec l'ID Supabase
    const user = await prisma.user.create({
      data: {
        id: authData.user.id,
        email: body.email,
        name: `${body.firstName} ${body.lastName}`,
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        country: body.country,
        role: body.role,
        ownerType: body.ownerType ?? null,
        emailVerified: true,
      },
    })

    // Telegram — nouvelle inscription
    const now = new Date()
    await sendTelegramNotification(
      `🆕 *Nouvelle inscription*\n👤 ${user.firstName} ${user.lastName}\n📧 ${user.email}\n📱 ${user.phone}\n🌍 Pays : ${user.country}\n🎭 Profil : ${user.role}${user.ownerType ? ` (${user.ownerType})` : ''}\n📅 Le ${formatTelegramDate(now)} à ${formatTelegramTime(now)}`,
    )

    // Envoyer l'email de bienvenue
    const dashboardUrl = user.role === 'TENANT'
      ? `${FRONTEND_URL}/tenant/dashboard`
      : `${FRONTEND_URL}/dashboard`

    await resend.emails.send({
      from: FROM_EMAIL,
      to: user.email,
      subject: 'Bienvenue sur Roofly !',
      react: createElement(WelcomeEmail, {
        firstName: user.firstName,
        role: user.role as 'OWNER' | 'TENANT',
        dashboardUrl,
      }),
    })

    res.status(201).json({
      message: 'Compte créé avec succès. Vous pouvez vous connecter.',
      userId: user.id,
    })
  } catch (error) {
    console.error('[Register Error]', error)
    const message = error instanceof Error ? error.message : 'Erreur lors de la création du compte'
    res.status(500).json({ error: message })
  }
}

/**
 * Profil utilisateur — retourne les données Prisma de l'utilisateur connecté
 */
export async function me(req: Request, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      country: true,
      avatarUrl: true,
      role: true,
      plan: true,
      planSource: true,
      trialPlan: true,
      trialStartedAt: true,
      trialEndsAt: true,
      emailVerified: true,
      isActive: true,
      currency: true,
      ownerType: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  res.json({ user })
}

/**
 * Suppression de compte — supprime dans Supabase Auth et Prisma
 */
export async function deleteAccount(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id

    // Supprimer dans Supabase Auth
    await deleteAuthUser(userId)

    // Supprimer dans Prisma (cascade via les relations)
    await prisma.user.delete({ where: { id: userId } })

    res.json({ message: 'Compte supprimé avec succès' })
  } catch (error) {
    console.error('[DeleteAccount Error]', error)
    res.status(500).json({ error: 'Erreur lors de la suppression du compte' })
  }
}

/**
 * Sync — crée l'entrée Prisma si un utilisateur Supabase Auth existe
 * mais n'a pas encore de profil Prisma (ex: OAuth Google)
 */
export async function syncProfile(req: Request, res: Response): Promise<void> {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }

    const token = authHeader.slice(7)
    const authUser = await validateToken(token)

    if (!authUser) {
      res.status(401).json({ error: 'Token invalide' })
      return
    }

    // Vérifier si le profil Prisma existe déjà
    let user = await prisma.user.findUnique({ where: { id: authUser.id } })

    if (!user) {
      // Créer le profil Prisma à partir des métadonnées Supabase
      const meta = authUser.user_metadata ?? {}
      user = await prisma.user.create({
        data: {
          id: authUser.id,
          email: authUser.email!,
          name: meta.full_name ?? meta.name ?? '',
          firstName: meta.firstName ?? meta.full_name?.split(' ')[0] ?? '',
          lastName: meta.lastName ?? meta.full_name?.split(' ').slice(1).join(' ') ?? '',
          emailVerified: !!authUser.email_confirmed_at,
          avatarUrl: meta.avatar_url ?? null,
        },
      })
    }

    res.json({ user })
  } catch (error) {
    console.error('[SyncProfile Error]', error)
    res.status(500).json({ error: 'Erreur lors de la synchronisation du profil' })
  }
}
