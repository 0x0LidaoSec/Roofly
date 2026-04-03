import { useTranslation } from 'react-i18next'

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const current = i18n.language.startsWith('fr') ? 'fr' : 'en'

  return (
    <button
      onClick={() => void i18n.changeLanguage(current === 'fr' ? 'en' : 'fr')}
      className="text-xs font-medium px-2 py-1 rounded border border-gray-200 hover:bg-gray-50 text-gray-600"
    >
      {current === 'fr' ? 'EN' : 'FR'}
    </button>
  )
}
