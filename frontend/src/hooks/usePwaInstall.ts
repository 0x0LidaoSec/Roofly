import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function usePwaInstall() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const isDismissed = localStorage.getItem('pwa_install_dismissed') === 'true'

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
      setIsInstallable(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
  }

  const dismiss = () => {
    localStorage.setItem('pwa_install_dismissed', 'true')
    setIsInstallable(false)
  }

  return {
    isInstallable: (isInstallable || isIos) && !isDismissed,
    isIos,
    install,
    dismiss,
  }
}
