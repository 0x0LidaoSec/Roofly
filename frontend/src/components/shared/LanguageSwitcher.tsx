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
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2) Quand i18n change, on garde le query param synchronisé
  useEffect(() => {
    const urlLang = normalize(searchParams.get('lang'))
    if (urlLang !== current) {
      const next = new URLSearchParams(searchParams)
      next.set('lang', current.toUpperCase())
      setSearchParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const toggle = () => {
    const next: LangCode = current === 'fr' ? 'en' : 'fr'
    void i18n.changeLanguage(next)
    try {
      localStorage.setItem('i18nextLng', next)
    } catch {}
    const params = new URLSearchParams(searchParams)
    params.set('lang', next.toUpperCase())
    setSearchParams(params, { replace: true })
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={current === 'fr' ? 'Passer en anglais' : 'Switch to French'}
      title={current === 'fr' ? 'English' : 'Français'}
      className="inline-flex items-center justify-center min-w-[44px] h-9 px-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 active:scale-95 text-current text-xs font-bold uppercase tracking-[0.15em] transition-all"
    >
      {current.toUpperCase()}
    </button>
  )
}
