import { useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, Users, Building2, Banknote, AlertTriangle, CreditCard, Settings, LogOut, ChevronLeft, ChevronRight, Shield } from 'lucide-react'
import { useUIStore } from '../../store/uiStore'
import { useAuth } from '../../hooks/useAuth'
import { LanguageSwitcher } from '../shared/LanguageSwitcher'
import { cn } from '../../lib/utils'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'nav.dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'nav.users' },
  { to: '/admin/properties', icon: Building2, label: 'nav.properties' },
  { to: '/admin/payments', icon: Banknote, label: 'nav.payments' },
  { to: '/admin/reports', icon: AlertTriangle, label: 'nav.signalements' },
  { to: '/admin/subscriptions', icon: CreditCard, label: 'nav.subscriptions' },
  { to: '/admin/settings', icon: Settings, label: 'nav.settings' },
]

const SIDEBAR = '#1F2937'

export default function AdminLayout() {
  const { t } = useTranslation()
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUIStore()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [location.pathname, setSidebarOpen])

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={toggleSidebar} />
      )}

      <aside
        className={cn(
          'flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out z-30',
          'fixed inset-y-0 left-0 md:relative md:translate-x-0',
          sidebarOpen ? 'w-64 translate-x-0' : 'w-16 -translate-x-full md:translate-x-0',
        )}
        style={{ backgroundColor: SIDEBAR }}
      >
        {/* Logo */}
        <div className={cn('flex items-center h-16 border-b border-white/10 flex-shrink-0', sidebarOpen ? 'px-5 gap-3' : 'justify-center')}>
          <div className="w-8 h-8 rounded-lg bg-red-500/80 flex items-center justify-center flex-shrink-0">
            <Shield style={{ width: 16, height: 16 }} className="text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <span className="font-bold text-lg text-white tracking-tight">Roofly</span>
              <span className="ml-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded font-semibold tracking-wider">ADMIN</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const label = t(item.label)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={!sidebarOpen ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-lg transition-all duration-150 text-sm font-medium relative',
                    sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5',
                    isActive ? 'bg-white/15 text-white' : 'text-white/55 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-red-400 rounded-r-full" />}
                    <Icon style={{ width: 18, height: 18 }} className="flex-shrink-0" />
                    {sidebarOpen && <span>{label}</span>}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-white/10 space-y-0.5">
          <button
            onClick={() => void logout()}
            title={!sidebarOpen ? t('auth.logout') : undefined}
            className={cn('flex items-center rounded-lg w-full transition-all duration-150 text-sm font-medium text-white/55 hover:bg-white/10 hover:text-white',
              sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5')}
          >
            <LogOut style={{ width: 18, height: 18 }} />
            {sidebarOpen && <span>{t('auth.logout')}</span>}
          </button>
          <button
            onClick={toggleSidebar}
            className={cn('hidden md:flex items-center rounded-lg w-full transition-all duration-150 text-sm text-white/30 hover:bg-white/10 hover:text-white mt-2',
              sidebarOpen ? 'gap-3 px-3 py-2' : 'justify-center py-2')}
          >
            {sidebarOpen ? <><ChevronLeft style={{ width: 16, height: 16 }} /><span className="text-xs">{t('common.collapse')}</span></> : <ChevronRight style={{ width: 16, height: 16 }} />}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-white border-b border-gray-200/80 h-16 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
          <button onClick={toggleSidebar} className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
              <Shield className="w-3 h-3" /> {t('nav.adminPanel')}
            </span>
            <LanguageSwitcher />
            <button
              onClick={() => navigate('/admin/settings')}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#1F2937] text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {user?.firstName?.[0]?.toUpperCase() ?? 'A'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-none">{user?.firstName}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-none">{t('auth.administrator')}</p>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
