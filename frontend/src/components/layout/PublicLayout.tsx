import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../shared/LanguageSwitcher'
import { PwaInstallBanner } from '../shared/PwaInstallBanner'
import { useAuthStore } from '../../store/authStore'
import { useAuth } from '../../hooks/useAuth'

export default function PublicLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated } = useAuthStore()
  const { logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Ferme le menu mobile a chaque changement de route
  useEffect(() => { setMobileNavOpen(false) }, [location.pathname, location.hash])

  const dashboardHref =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'OWNER' ? '/dashboard' : '/tenant/dashboard'

  useEffect(() => {
    let rafId = 0
    let lastScrolled = scrolled
    const onScroll = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        const next = window.scrollY > 40
        if (next !== lastScrolled) {
          lastScrolled = next
          setScrolled(next)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <div className="max-w-7xl mx-auto px-4 md:px-10 h-16 md:h-20 flex items-center justify-between gap-2">
            {/* Logo */}
            <Link to="/marketplace" className="flex items-center gap-2 md:gap-3 group min-w-0 flex-shrink-0">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center transition-transform group-hover:scale-105 flex-shrink-0">
                <span className="text-white font-bold font-display text-base md:text-lg">R</span>
              </div>
              <span className={`font-display text-lg md:text-2xl font-semibold tracking-tight transition-colors ${scrolled ? 'text-[#1E3A5F]' : 'text-white'}`}>
                Roofly
              </span>
            </Link>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {[
                { to: '/marketplace#listings', label: t('nav.properties'), anchor: 'listings' },
                { to: '/pricing', label: t('nav.pricing') },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => {
                    // Deja sur /marketplace -> on scrolle directement vers la section sans re-navigation
                    if (item.anchor && location.pathname === '/marketplace') {
                      e.preventDefault()
                      document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  }}
                  className={`text-sm font-medium tracking-wide transition-colors underline-gold ${
                    scrolled ? 'text-gray-700 hover:text-[#1E3A5F]' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* CTA */}
            <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
              {/* Toggle menu mobile — hamburger epure (md:hidden) */}
              <button
                type="button"
                onClick={() => setMobileNavOpen((o) => !o)}
                aria-label={mobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={mobileNavOpen}
                className={`md:hidden w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
                  scrolled ? 'hover:bg-gray-100 text-[#1E3A5F]' : 'hover:bg-white/10 text-white'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileNavOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />}
                </svg>
              </button>
              <LanguageSwitcher variant={scrolled ? 'light' : 'dark'} />
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen((o) => !o)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all ${
                      scrolled
                        ? 'hover:bg-gray-100 text-[#1E3A5F]'
                        : 'hover:bg-white/10 text-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1E3A5F] to-[#F97316] flex items-center justify-center text-white text-xs font-bold">
                      {(user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate">
                      {user.firstName || user.email}
                    </span>
                    <svg className={`w-4 h-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-xs text-gray-500">{t('common.loggedInAs')}</p>
                          <p className="text-sm font-semibold text-[#1E3A5F] truncate">{user.email}</p>
                          <p className="text-xs text-[#F97316] font-medium mt-0.5">{user.role}</p>
                        </div>
                        <Link
                          to={dashboardHref}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                          {t('common.myDashboard')}
                        </Link>
                        <button
                          onClick={() => {
                            setMenuOpen(false)
                            void logout()
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                          {t('auth.logout')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`hidden md:inline text-sm font-medium transition-colors ${
                      scrolled ? 'text-gray-700 hover:text-[#1E3A5F]' : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {t('auth.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="bg-[#1E3A5F] text-white text-[11px] md:text-sm font-semibold px-2.5 md:px-5 py-1.5 md:py-2.5 rounded-lg md:rounded-xl hover:bg-[#162d4a] transition-all hover:shadow-lg hover:shadow-[#1E3A5F]/20 whitespace-nowrap"
                  >
                    <span className="md:hidden">{t('auth.signup')}</span>
                    <span className="hidden md:inline">{t('common.getStarted')}</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Panneau nav mobile — md:hidden, se plie sous le header */}
          {mobileNavOpen && (
            <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
              <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
                {[
                  { to: '/marketplace#listings', label: t('nav.properties'), anchor: 'listings' },
                  { to: '/pricing', label: t('nav.pricing') },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={(e) => {
                      if (item.anchor && location.pathname === '/marketplace') {
                        e.preventDefault()
                        document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      setMobileNavOpen(false)
                    }}
                    className="flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#1E3A5F] transition-colors"
                  >
                    <span>{item.label}</span>
                    <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </Link>
                ))}
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#1E3A5F] transition-colors border-t border-gray-50 mt-1 pt-4"
                  >
                    <span>{t('auth.login')}</span>
                    <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </Link>
                )}
              </nav>
            </div>
          )}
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
                  {t('public.footerTagline')}
                </p>
                <div className="flex gap-3 mt-5">
                  {['🇸🇳', '🇨🇮', '🇨🇲', '🇧🇯', '🇳🇬', '🇬🇭'].map((f, i) => (
                    <span key={i} className="text-xl opacity-80">{f}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white font-medium text-sm mb-4 tracking-wide uppercase text-xs">{t('nav.platform')}</p>
                <div className="space-y-2.5">
                  {[[t('nav.marketplace'), '/marketplace'], [t('nav.pricing'), '/pricing'], [t('auth.login'), '/login'], [t('auth.signup'), '/register']].map(([l, h]) => (
                    <Link key={h} to={h} className="block text-sm hover:text-white transition-colors">{l}</Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white font-medium text-sm mb-4 tracking-wide uppercase text-xs">{t('nav.legal')}</p>
                <div className="space-y-2.5">
                  {[[t('nav.report'), '/report'], [t('nav.terms'), '/'], [t('nav.privacy'), '/']].map(([l, h]) => (
                    <Link key={l} to={h} className="block text-sm hover:text-white transition-colors">{l}</Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
              <p>{t('public.allRightsReserved')}</p>
              <p className="flex items-center gap-2">{t('public.securePayments')}</p>
            </div>
          </div>
        </footer>
      )}

      <PwaInstallBanner />
    </div>
  )
}
