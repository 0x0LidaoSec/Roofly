import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { auth } from '../lib/auth'
import { resend, FROM_EMAIL } from '../lib/resend'
import { sendTelegramNotification, formatTelegramDate, formatTelegramTime } from '../lib/telegram'
import { createElement } from 'react'
import { WelcomeEmail } from '../emails/WelcomeEmail'
import type { RegisterInput } from '../schemas/auth.schema'

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'

// Cast vers Headers natif pour better-auth (compatible avec IncomingHttpHeaders)
function toHeaders(headers: Request['headers']): Headers {
  return headers as unknown as Headers
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as RegisterInput

    // Vérifier si l'email est déjà utilisé
    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) {
      res.status(409).json({ error: 'Un compte avec cet email existe déjà' })
      return
    }

    // Créer l'utilisateur via better-auth
    const result = await auth.api.signUpEmail({
      body: {
        email: body.email,
        password: body.password,
        name: `${body.firstName} ${body.lastName}`,
      },
    })

    if (!result?.user) {
      res.status(500).json({ error: 'Erreur lors de la création du compte' })
      return
    }

    // Mettre à jour avec les champs supplémentaires Roofly
    const user = await prisma.user.update({
      where: { email: body.email },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        country: body.country,
        role: body.role,
        ownerType: body.ownerType ?? null,
      },
    })

    // Telegram — nouvelle inscription
    const now = new Date()
    await sendTelegramNotification(
      `🆕 *Nouvelle inscription*\n👤 ${user.firstName} ${user.lastName}\n📧 ${user.email}\n📱 ${user.phone}\n🌍 Pays : ${user.country}\n🎭 Profil : ${user.role}${user.ownerType ? ` (${user.ownerType})` : ''}\n📅 Le ${formatTelegramDate(now)} à ${formatTelegramTime(now)}`,
    )

    res.status(201).json({
      message: 'Compte créé. Vérifiez votre email pour activer votre compte.',
    })
  } catch (error) {
    console.error('[Register Error]', error)
    const message = error instanceof Error ? error.message : 'Erreur lors de la création du compte'
    res.status(500).json({ error: message })
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string }

    await auth.api.signInEmail({
      body: { email, password },
      headers: toHeaders(req.headers),
    })

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        plan: true,
        trialPlan: true,
        trialEndsAt: true,
        isActive: true,
        emailVerified: true,
        country: true,
        currency: true,
        avatarUrl: true,
        ownerType: true,
      },
    })

    if (!user) {
      res.status(401).json({ error: 'Utilisateur introuvable' })
      return
    }

    // Vérification email désactivée pour le moment
    // if (!user.emailVerified) {
    //   res.status(403).json({ error: 'Veuillez vérifier votre email avant de vous connecter.' })
    //   return
    // }

    if (!user.isActive) {
      res.status(403).json({ error: 'Compte suspendu. Contactez le support.' })
      return
    }

    res.json({ user })
  } catch (_error) {
    res.status(401).json({ error: 'Email ou mot de passe incorrect' })
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  try {
    await auth.api.signOut({ headers: toHeaders(req.headers) })
    res.json({ message: 'Déconnecté avec succès' })
  } catch (_error) {
    res.json({ message: 'Déconnecté avec succès' })
  }
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as { email: string }

    await (auth.api as unknown as { requestPasswordReset: (opts: { body: { email: string; redirectTo: string } }) => Promise<unknown> }).requestPasswordReset({
      body: { email, redirectTo: `${FRONTEND_URL}/reset-password` },
    })

    res.json({ message: 'Si cet email existe, vous recevrez un lien de réinitialisation.' })
  } catch (_error) {
    // Réponse identique que l'utilisateur existe ou non (sécurité)
    res.json({ message: 'Si cet email existe, vous recevrez un lien de réinitialisation.' })
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const { token, password } = req.body as { token: string; password: string }

    await auth.api.resetPassword({
      body: { token, newPassword: password },
    })

    res.json({ message: 'Mot de passe réinitialisé avec succès' })
  } catch (_error) {
    res.status(400).json({ error: 'Token invalide ou expiré' })
  }
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  try {
    const token = req.params.token as string

    await auth.api.verifyEmail({
      query: { token },
    })

    // Récupérer la session pour envoyer le mail de bienvenue
    const session = await auth.api.getSession({ headers: toHeaders(req.headers) })
    if (session?.user) {
      const user = await prisma.user.findUnique({ where: { id: session.user.id } })
      if (user) {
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

        const now = new Date()
        await sendTelegramNotification(
          `✅ *Email vérifié*\n👤 ${user.firstName} ${user.lastName}\n📧 ${user.email}\n🎭 ${user.role}\n📅 Le ${formatTelegramDate(now)} à ${formatTelegramTime(now)}`,
        )

        res.json({ user, message: 'Email vérifié avec succès' })
        return
      }
    }

    res.json({ message: 'Email vérifié avec succès' })
  } catch (_error) {
    res.status(400).json({ error: 'Token de vérification invalide ou expiré' })
  }
}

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

export async function resendVerification(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as { email: string }

    await auth.api.sendVerificationEmail({
      body: { email, callbackURL: `${FRONTEND_URL}/verify-email` },
    })

    res.json({ message: 'Email de vérification renvoyé' })
  } catch (_error) {
    res.json({ message: 'Email de vérification renvoyé' })
  }
}
