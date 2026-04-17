import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Globe } from 'lucide-react'

type LangCode = 'fr' | 'en'
type Variant = 'dark' | 'light' | 'auto'

const normalize = (raw?: string | null): LangCode => {
  if (!raw) return 'fr'
  return raw.toLowerCase().startsWith('en') ? 'en' : 'fr'
}

interface LanguageSwitcherProps {
  /**
   * `dark` : sur fond sombre (hero public, sidebar admin)
   * `light` : sur fond clair (dashboards, formulaires)
   * `auto`  : hérite de la couleur du parent (défaut)
   */
  variant?: Variant
  className?: string
}

export function LanguageSwitcher({ variant = 'auto', className = '' }: LanguageSwitcherProps) {
  const { i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const current: LangCode = normalize(i18n.language)

  // Applique la langue depuis l'URL au montage
  useEffect(() => {
    const fromUrl = normalize(searchParams.get('lang'))
    if (searchParams.get('lang') && fromUrl !== current) {
      void i18n.changeLanguage(fromUrl)
      try { localStorage.setItem('i18nextLng', fromUrl) } catch { /* noop */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync URL ?lang=XX avec la langue active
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
    try { localStorage.setItem('i18nextLng', next) } catch { /* noop */ }
    const params = new URLSearchParams(searchParams)
    params.set('lang', next.toUpperCase())
    setSearchParams(params, { replace: true })
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }

  const wrap =
    variant === 'dark'
      ? 'bg-white/10 backdrop-blur-md border border-white/20 text-white'
      : variant === 'light'
      ? 'bg-gray-50 border border-gray-200 text-gray-700'
      : 'bg-white/10 backdrop-blur-md border border-white/20 text-current'

  return (
    <div
      role="group"
      aria-label={current === 'fr' ? 'Sélecteur de langue' : 'Language switcher'}
      className={`relative inline-flex items-center h-8 md:h-9 p-0.5 md:p-1 rounded-full shadow-sm overflow-hidden ${wrap} ${className}`}
    >
      <Globe className="w-3.5 h-3.5 ml-2 mr-1 opacity-60 flex-shrink-0" aria-hidden="true" />

      {/* Indicateur coulissant (pill dorée) */}
      <span
        aria-hidden="true"
        className="absolute top-0.5 bottom-0.5 md:top-1 md:bottom-1 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#C09F27] shadow-md shadow-[#D4AF37]/30 transition-transform duration-300 ease-out"
        style={{
          left: '28px',
          width: 'calc(50% - 16px)',
          transform: current === 'fr' ? 'translateX(0)' : 'translateX(calc(100% + 2px))',
        }}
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
            className={`relative z-10 flex items-center justify-center px-2.5 md:px-3 h-7 min-w-[34px] md:min-w-[40px] rounded-full text-[10px] md:text-[11px] font-bold uppercase tracking-[0.12em] transition-colors duration-200 ${
              active ? 'text-white' : 'opacity-55 hover:opacity-100'
            }`}
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}
