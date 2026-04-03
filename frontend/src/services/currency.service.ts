import axios from 'axios'

const CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'ZAR', 'USD', 'EUR']

// Cache simple en mémoire pour les taux de change
let cachedRates: Record<string, number> | null = null
let cacheTime = 0
const CACHE_DURATION = 3600000 // 1h

export const currencyService = {
  getSupportedCurrencies: () => CURRENCIES,

  getRates: async (base = 'XOF'): Promise<Record<string, number>> => {
    const now = Date.now()
    if (cachedRates && now - cacheTime < CACHE_DURATION) return cachedRates

    try {
      const key = import.meta.env.VITE_EXCHANGE_RATE_API_KEY
      if (!key) return {}
      const { data } = await axios.get(
        `https://v6.exchangerate-api.com/v6/${key}/latest/${base}`,
      )
      cachedRates = data.conversion_rates as Record<string, number>
      cacheTime = now
      return cachedRates
    } catch {
      return {}
    }
  },

  convert: (amount: number, from: string, to: string, rates: Record<string, number>): number => {
    if (from === to || !rates[to]) return amount
    const toUSD = amount / (rates[from] ?? 1)
    return toUSD * (rates[to] ?? 1)
  },

  format: (amount: number, currency: string): string => {
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
    } catch {
      return `${amount.toLocaleString('fr-FR')} ${currency}`
    }
  },
}
