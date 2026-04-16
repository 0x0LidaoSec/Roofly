import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'

type LangCode = 'fr' | 'en'

const normalize = (raw?: string | null): LangCode => {
  if (!raw) return 'fr'
  return raw.toLowerCase().startsWith('en') ? 'en' : 'fr'
}

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const current: LangCode = normalize(i18n.language)

  // 1) Au montage : si ?lang=XX est présent, on l'applique
  useEffect(() => {
    const fromUrl = normalize(searchParams.get('lang'))
    if (searchParams.get('lang') && fromUrl !== current) {
      void i18n.changeLanguage(fromUrl)
      try {
        localStorage.setItem('i18nextLng', fromUrl)
      } catch { /* storage indisponible */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2) Sync URL ?lang=XX avec la langue active
  useEffect(() => {
    const urlLang = normalize(searchParams.get('lang'))
    if (urlLang !== current) {
      const next = new URLSearchParams(searchParams)
      next.set('lang', current.toUpperCase())
      setSearchParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const setLang = (next: LangCode) => {
    if (next === current) return
    void i18n.changeLanguage(next)
    try {
      localStorage.setItem('i18nextLng', next)
    } catch { /* storage indisponible */ }
    const params = new URLSearchParams(searchParams)
    params.set('lang', next.toUpperCase())
    setSearchParams(params, { replace: true })
  }

  // Segmented control : FR | EN avec pill dorée sous l'actif
  return (
    <div
      role="group"
      aria-label={current === 'fr' ? 'Sélecteur de langue' : 'Language switcher'}
      className="relative inline-flex items-center h-8 md:h-9 p-0.5 md:p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-sm"
    >
      {/* Indicateur coulissant (pill dorée) */}
      <span
        aria-hidden="true"
        className="absolute top-0.5 bottom-0.5 md:top-1 md:bottom-1 w-[calc(50%-2px)] md:w-[calc(50%-4px)] rounded-full bg-gradient-to-br from-[#D4AF37] to-[#C09F27] shadow-md shadow-[#D4AF37]/30 transition-transform duration-300 ease-out"
        style={{ transform: current === 'fr' ? 'translateX(0)' : 'translateX(calc(100% + 4px))' }}
      />

      {(['fr', 'en'] as const).map((code) => {
        const active = current === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            aria-label={code === 'fr' ? 'Français' : 'English'}
            className={`relative z-10 flex items-center justify-center px-2 md:px-3 h-7 min-w-[32px] md:min-w-[40px] rounded-full text-[10px] md:text-[11px] font-bold uppercase tracking-[0.12em] transition-colors duration-200 ${
              active ? 'text-white' : 'text-current opacity-60 hover:opacity-100'
            }`}
          >
            <span>{code}</span>
          </button>
        )
      })}
    </div>
  )
}
