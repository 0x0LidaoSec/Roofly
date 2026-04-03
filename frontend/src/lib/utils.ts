import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

// Formate un montant avec sa devise (stocké en XOF, affiché selon préférence)
export function formatAmount(amount: number, currency = 'XOF'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Formate une date en timezone Afrique/Lomé (UTC+1)
export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Lome',
    ...options,
  }).format(new Date(date))
}

// Calcule le nombre de jours restants jusqu'à une date
export function daysUntil(date: Date | string): number {
  const diff = new Date(date).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// Masque partiellement un email (ex: j***@example.com)
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return email
  return `${local[0]}***@${domain}`
}
