import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const LANGS = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
] as const

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const current = i18n.language.startsWith('fr') ? 'fr' : 'en'
  const active = LANGS.find((l) => l.code === current) ?? LANGS[0]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-current transition-all"
        aria-label="Change language"
      >
        <span className="text-sm leading-none">{active.flag}</span>
        <span className="uppercase tracking-wider">{active.code}</span>
        <svg className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
            {LANGS.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  void i18n.changeLanguage(lang.code)
                  try {
                    localStorage.setItem('i18nextLng', lang.code)
                  } catch {}
                  setOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  current === lang.code
                    ? 'bg-[#1E3A5F]/5 text-[#1E3A5F] font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="text-base">{lang.flag}</span>
                <span>{lang.label}</span>
                {current === lang.code && (
                  <svg className="w-4 h-4 ml-auto text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
