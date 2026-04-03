import { usePwaInstall } from '../../hooks/usePwaInstall'
import { useAuthStore } from '../../store/authStore'

export function PwaInstallBanner() {
  const { isInstallable, isIos, install, dismiss } = usePwaInstall()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (!isInstallable || !isAuthenticated) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white border border-gray-200 rounded-xl shadow-lg p-4 z-50">
      <div className="flex items-start gap-3">
        <div className="text-2xl">📱</div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900 text-sm">Installer Roofly</p>
          {isIos ? (
            <p className="text-xs text-gray-500 mt-0.5">
              Appuyez sur <strong>Partager</strong> puis <strong>Sur l'écran d'accueil</strong>
            </p>
          ) : (
            <p className="text-xs text-gray-500 mt-0.5">Accédez rapidement depuis votre écran d'accueil</p>
          )}
        </div>
        <button onClick={dismiss} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
      </div>
      {!isIos && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => void install()}
            className="flex-1 bg-[#1E3A5F] text-white text-sm font-medium py-2 rounded-lg"
          >
            Installer
          </button>
          <button
            onClick={dismiss}
            className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-lg"
          >
            Plus tard
          </button>
        </div>
      )}
    </div>
  )
}
