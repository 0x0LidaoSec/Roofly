import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '../shared/LanguageSwitcher'
import { PwaInstallBanner } from '../shared/PwaInstallBanner'

export default function PublicLayout() {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {!isAuthPage && (
        <header
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
            scrolled
              ? 'bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm'
              : 'bg-transparent'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
            {/* Logo */}
            <Link to="/marketplace" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center transition-transform group-hover:scale-105">
                <span className="text-white font-bold font-display text-lg">R</span>
              </div>
              <span className={`font-display text-2xl font-semibold tracking-tight transition-colors ${scrolled ? 'text-[#1E3A5F]' : 'text-white'}`}>
                Roofly
              </span>
            </Link>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {[
                { to: '/marketplace', label: 'Propriétés' },
                { to: '/pricing', label: 'Tarifs' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium tracking-wide transition-colors underline-gold ${
                    scrolled ? 'text-gray-700 hover:text-[#1E3A5F]' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* CTA */}
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link
                to="/login"
                className={`text-sm font-medium transition-colors ${
                  scrolled ? 'text-gray-700 hover:text-[#1E3A5F]' : 'text-white/90 hover:text-white'
                }`}
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all hover:shadow-lg hover:shadow-[#1E3A5F]/20"
              >
                Commencer
              </Link>
            </div>
          </div>
        </header>
      )}

      <main>
        <Outlet />
      </main>

      {!isAuthPage && (
        <footer className="bg-[#0D1B2E] text-white/60 py-16 px-6 mt-24">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-10 mb-12">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                    <span className="text-white font-bold font-display text-lg">R</span>
                  </div>
                  <span className="font-display text-2xl font-semibold text-white">Roofly</span>
                </div>
                <p className="text-sm leading-relaxed max-w-xs">
                  La plateforme de référence pour la gestion immobilière en Afrique subsaharienne.
                </p>
                <div className="flex gap-3 mt-5">
                  {['🇸🇳', '🇨🇮', '🇨🇲', '🇧🇯', '🇳🇬', '🇬🇭'].map((f, i) => (
                    <span key={i} className="text-xl opacity-80">{f}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white font-medium text-sm mb-4 tracking-wide uppercase text-xs">Plateforme</p>
                <div className="space-y-2.5">
                  {[['Marketplace', '/marketplace'], ['Tarifs', '/pricing'], ['Connexion', '/login'], ['S\'inscrire', '/register']].map(([l, h]) => (
                    <Link key={h} to={h} className="block text-sm hover:text-white transition-colors">{l}</Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white font-medium text-sm mb-4 tracking-wide uppercase text-xs">Légal</p>
                <div className="space-y-2.5">
                  {[['Signalement', '/report'], ['Mentions légales', '/'], ['Confidentialité', '/']].map(([l, h]) => (
                    <Link key={l} to={h} className="block text-sm hover:text-white transition-colors">{l}</Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
              <p>© 2024 Roofly. Tous droits réservés.</p>
              <p className="flex items-center gap-2">Paiements sécurisés · CinetPay · Flutterwave · FedaPay</p>
            </div>
          </div>
        </footer>
      )}

      <PwaInstallBanner />
    </div>
  )
}
