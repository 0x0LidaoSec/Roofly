import { Request, Response } from 'express'
import { randomBytes } from 'crypto'
import { prisma } from '../lib/prisma'
import { createAuthUser, deleteAuthUser, validateToken } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { redis } from '../lib/redis'
import { resend, FROM_EMAIL } from '../lib/resend'
import { sendTelegramNotification, formatTelegramDate, formatTelegramTime } from '../lib/telegram'
import { createElement } from 'react'
import { WelcomeEmail } from '../emails/WelcomeEmail'
import { VerifyEmailEmail } from '../emails/VerifyEmailEmail'
import { ResetPasswordEmail } from '../emails/ResetPasswordEmail'
import type {
  RegisterInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  VerifyResetCodeInput,
  VerifyEmailInput,
  ResendVerificationInput,
} from '../schemas/auth.schema'

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'

// TTL (secondes) — code reset 15 min, verify email 24h, reset-token intermediaire 10 min
const RESET_CODE_TTL = 15 * 60
const VERIFY_TOKEN_TTL = 24 * 60 * 60
const RESET_TOKEN_TTL = 10 * 60

const genCode6 = () => Math.floor(100000 + Math.random() * 900000).toString()
const genToken = () => randomBytes(32).toString('hex')

async function sendVerificationEmail(userEmail: string, firstName: string): Promise<string> {
  const token = genToken()
  await redis.set(`verify-email:${token}`, userEmail, { ex: VERIFY_TOKEN_TTL })
  const verificationUrl = `${FRONTEND_URL}/verify-email?token=${token}`
  await resend.emails.send({
    from: FROM_EMAIL,
    to: userEmail,
    subject: 'Confirmez votre email — Roofly',
    react: createElement(VerifyEmailEmail, { firstName, verificationUrl }),
  })
  return token
}

/**
 * Inscription — crée Supabase Auth + Prisma, envoie welcome + verif email
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as RegisterInput

    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) {
      res.status(409).json({ error: 'Un compte avec cet email existe déjà' })
      return
    }

    const { data: authData, error: authError } = await createAuthUser(
      body.email,
      body.password,
      { firstName: body.firstName, lastName: body.lastName, role: body.role },
    )

    if (authError || !authData.user) {
      console.error('[Register] Supabase Auth error:', authError)
      res.status(500).json({ error: authError?.message ?? 'Erreur lors de la création du compte' })
      return
    }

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
        emailVerified: false,
      },
    })

    const now = new Date()
    await sendTelegramNotification(
      `🆕 *Nouvelle inscription*\n👤 ${user.firstName} ${user.lastName}\n📧 ${user.email}\n📱 ${user.phone}\n🌍 Pays : ${user.country}\n🎭 Profil : ${user.role}${user.ownerType ? ` (${user.ownerType})` : ''}\n📅 Le ${formatTelegramDate(now)} à ${formatTelegramTime(now)}`,
    )

    // Génère token de vérification et envoie welcome email combiné
    const verifyToken = genToken()
    await redis.set(`verify-email:${verifyToken}`, user.email, { ex: VERIFY_TOKEN_TTL })
    const verificationUrl = `${FRONTEND_URL}/verify-email?token=${verifyToken}`
    const dashboardUrl = user.role === 'TENANT'
      ? `${FRONTEND_URL}/tenant/dashboard`
      : `${FRONTEND_URL}/dashboard`

    await resend.emails.send({
      from: FROM_EMAIL,
      to: user.email,
      subject: 'Bienvenue sur Roofly — confirmez votre email',
      react: createElement(WelcomeEmail, {
        firstName: user.firstName,
        role: user.role as 'OWNER' | 'TENANT',
        dashboardUrl,
        verificationUrl,
      }),
    })

    res.status(201).json({
      message: 'Compte créé avec succès. Un email de confirmation a été envoyé.',
      userId: user.id,
    })
  } catch (error) {
    console.error('[Register Error]', error)
    const message = error instanceof Error ? error.message : 'Erreur lors de la création du compte'
    res.status(500).json({ error: message })
  }
}

/**
 * Vérification email — consomme le token Redis et marque l'user Prisma verified
 */
export async function verifyEmail(req: Request, res: Response): Promise<void> {
  try {
    const { token } = req.body as VerifyEmailInput
    const email = await redis.get<string>(`verify-email:${token}`)
    if (!email) {
      res.status(400).json({ error: 'Token invalide ou expiré' })
      return
    }

    await prisma.user.update({
      where: { email },
      data: { emailVerified: true },
    })
    await redis.del(`verify-email:${token}`)

    res.json({ message: 'Email vérifié avec succès' })
  } catch (error) {
    console.error('[VerifyEmail Error]', error)
    res.status(500).json({ error: 'Erreur lors de la vérification' })
  }
}

/**
 * Renvoyer l'email de vérification
 */
export async function resendVerification(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as ResendVerificationInput
    const user = await prisma.user.findUnique({ where: { email } })
    // Réponse neutre pour ne pas divulguer l'existence d'un compte
    if (!user || user.emailVerified) {
      res.json({ message: 'Si cet email est valide, un lien de confirmation a été envoyé.' })
      return
    }
    await sendVerificationEmail(user.email, user.firstName)
    res.json({ message: 'Email de confirmation renvoyé.' })
  } catch (error) {
    console.error('[ResendVerification Error]', error)
    res.status(500).json({ error: "Erreur lors de l'envoi de l'email" })
  }
}

/**
 * Mot de passe oublié — génère un code 6 chiffres, stocke dans Redis, envoie par email
 */
export async function forgotPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as ForgotPasswordInput
    const user = await prisma.user.findUnique({ where: { email } })

    // Réponse neutre dans tous les cas (anti énumération)
    if (!user) {
      res.json({ message: 'Si cet email est valide, un code a été envoyé.' })
      return
    }

    const code = genCode6()
    await redis.set(`reset-code:${email}`, code, { ex: RESET_CODE_TTL })
    // Compteur de tentatives distinct, expire avec le code
    await redis.set(`reset-attempts:${email}`, 0, { ex: RESET_CODE_TTL })

    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Code de réinitialisation — Roofly',
      react: createElement(ResetPasswordEmail, { firstName: user.firstName, code }),
    })

    res.json({ message: 'Si cet email est valide, un code a été envoyé.' })
  } catch (error) {
    console.error('[ForgotPassword Error]', error)
    res.status(500).json({ error: "Erreur lors de l'envoi du code" })
  }
}

/**
 * Vérification du code 6 chiffres — si OK, retourne un reset-token court
 */
export async function verifyResetCode(req: Request, res: Response): Promise<void> {
  try {
    const { email, code } = req.body as VerifyResetCodeInput

    const attempts = (await redis.get<number>(`reset-attempts:${email}`)) ?? 0
    if (attempts >= 5) {
      res.status(429).json({ error: 'Trop de tentatives. Demandez un nouveau code.' })
      return
    }

    const stored = await redis.get<string>(`reset-code:${email}`)
    if (!stored || stored !== code) {
      await redis.incr(`reset-attempts:${email}`)
      res.status(400).json({ error: 'Code invalide ou expiré' })
      return
    }

    const resetToken = genToken()
    await redis.set(`reset-token:${resetToken}`, email, { ex: RESET_TOKEN_TTL })

    res.json({ resetToken })
  } catch (error) {
    console.error('[VerifyResetCode Error]', error)
    res.status(500).json({ error: 'Erreur lors de la vérification du code' })
  }
}

/**
 * Reset password — accepte soit {resetToken, newPassword} soit {email, code, newPassword}
 */
export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as ResetPasswordInput & { resetToken?: string }
    let email: string | null = null

    if (body.resetToken) {
      email = await redis.get<string>(`reset-token:${body.resetToken}`)
      if (!email) {
        res.status(400).json({ error: 'Token de réinitialisation invalide ou expiré' })
        return
      }
    } else {
      const { email: bodyEmail, code } = body
      const stored = await redis.get<string>(`reset-code:${bodyEmail}`)
      if (!stored || stored !== code) {
        res.status(400).json({ error: 'Code invalide ou expiré' })
        return
      }
      email = bodyEmail
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      res.status(404).json({ error: 'Utilisateur introuvable' })
      return
    }

    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      password: body.newPassword,
    })
    if (error) {
      console.error('[ResetPassword] Supabase error:', error)
      res.status(500).json({ error: 'Erreur lors de la mise à jour du mot de passe' })
      return
    }

    // Nettoyage Redis
    await redis.del(`reset-code:${email}`)
    await redis.del(`reset-attempts:${email}`)
    if (body.resetToken) await redis.del(`reset-token:${body.resetToken}`)

    res.json({ message: 'Mot de passe mis à jour avec succès' })
  } catch (error) {
    console.error('[ResetPassword Error]', error)
    res.status(500).json({ error: 'Erreur lors de la réinitialisation' })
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
    await deleteAuthUser(userId)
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

    let user = await prisma.user.findUnique({ where: { id: authUser.id } })
    if (!user) {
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
