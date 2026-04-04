import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { dash } from '@better-auth/infra'
import { prisma } from './prisma'

export const auth = betterAuth({
  basePath: '/api/auth/better-auth',
  plugins: [dash()],
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3001',
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      // Import dynamique pour éviter les dépendances circulaires
      const { resend, FROM_EMAIL } = await import('./resend')
      const { ResetPasswordEmail } = await import('../emails/ResetPasswordEmail')
      const { createElement } = await import('react')
      await resend.emails.send({
        from: FROM_EMAIL,
        to: user.email,
        subject: 'Réinitialisation de votre mot de passe — Roofly',
        react: createElement(ResetPasswordEmail, {
          firstName: (user as { firstName?: string }).firstName ?? user.name,
          resetUrl: url,
        }),
      })
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      try {
        console.log('[Email] Envoi vérification à', user.email, '| URL:', url)
        const { resend, FROM_EMAIL } = await import('./resend')
        const { VerifyEmailEmail } = await import('../emails/VerifyEmailEmail')
        const { createElement } = await import('react')
        const result = await resend.emails.send({
          from: FROM_EMAIL,
          to: user.email,
          subject: 'Vérifiez votre adresse email — Roofly',
          react: createElement(VerifyEmailEmail, {
            firstName: (user as { firstName?: string }).firstName ?? user.name,
            verificationUrl: url,
          }),
        })
        console.log('[Email] Résultat envoi:', JSON.stringify(result))
      } catch (err) {
        console.error('[Email] ERREUR envoi vérification:', err)
      }
    },
    autoSignInAfterVerification: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  trustedOrigins: [
    process.env.FRONTEND_URL ?? 'http://localhost:5173',
    process.env.BETTER_AUTH_URL ?? 'http://localhost:3001',
    'https://roofly-beta.vercel.app',
  ],
})
