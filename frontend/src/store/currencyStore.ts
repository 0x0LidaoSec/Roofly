import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CurrencyState {
  currency: string
  rates: Record<string, number>
  setCurrency: (currency: string) => void
  setRates: (rates: Record<string, number>) => void
  // Convertit un montant depuis XOF vers la devise affichée
  convert: (amountXof: number) => number
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: 'XOF',
      rates: {},

      setCurrency: (currency) => set({ currency }),
      setRates: (rates) => set({ rates }),

      convert: (amountXof) => {
        const { currency, rates } = get()
        if (currency === 'XOF') return amountXof
        const rate = rates[currency]
        if (!rate) return amountXof
        return amountXof * rate
      },
    }),
    {
      name: 'roofly-currency',
      partialize: (state) => ({ currency: state.currency }),
    },
  ),
)
