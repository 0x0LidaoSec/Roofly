import { Resend } from 'resend'

export const FROM_EMAIL = 'Roofly <noreply@roofly.com>'

// Initialisation paresseuse — évite une exception au démarrage sans clé API
let _resend: Resend | null = null

export function getResend(): Resend {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) {
      if (process.env.NODE_ENV !== 'production') {
        if (process.env.NODE_ENV !== 'test') {
          console.warn('[Resend] RESEND_API_KEY manquante — les emails ne seront pas envoyés')
        }
      }
      // Retourne un mock en développement
      return { emails: { send: async () => ({ data: null, error: null }) } } as unknown as Resend
    }
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}

// Export de compatibilité pour les fichiers existants
export const resend = {
  emails: {
    send: (...args: Parameters<Resend['emails']['send']>) => getResend().emails.send(...args),
  },
}
