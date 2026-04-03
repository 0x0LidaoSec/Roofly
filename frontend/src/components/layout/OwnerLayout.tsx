import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard, Building2, Users, FileText, Banknote,
  Receipt, TrendingUp, MessageSquare, Store, Settings,
  CreditCard, LogOut, ChevronLeft, ChevronRight, Bell,
} from 'lucide-react'
import { useUIStore } from '../../store/uiStore'
import { useAuth } from '../../hooks/useAuth'
import { PlanBadge } from '../shared/PlanBadge'
import { TrialBadge } from '../shared/TrialBadge'
import { useNotificationStore } from '../../store/notificationStore'
import { LanguageSwitcher } from '../shared/LanguageSwitcher'
import { PwaInstallBanner } from '../shared/PwaInstallBanner'
import { cn } from '../../lib/utils'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'nav.dashboard' },
  { to: '/properties', icon: Building2, label: 'nav.properties' },
  { to: '/tenants', icon: Users, label: 'nav.tenants' },
  { to: '/leases', icon: FileText, label: 'nav.leases' },
  { to: '/payments', icon: Banknote, label: 'nav.payments' },
  { to: '/expenses', icon: Receipt, label: 'nav.expenses' },
  { to: '/reports', icon: TrendingUp, label: 'nav.reports' },
  { to: '/messages', icon: MessageSquare, label: 'nav.messages' },
  { to: '/marketplace', icon: Store, label: 'nav.marketplace' },
]

const bottomItems = [
  { to: '/settings', icon: Settings, label: 'nav.settings' },
  { to: '/settings/billing', icon: CreditCard, label: 'nav.billing' },
]

export default function OwnerLayout() {
  const { t } = useTranslation()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuth()
  const { unreadMessages } = useNotificationStore()
  const navigate = useNavigate()

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out z-30',
          'fixed inset-y-0 left-0 md:relative md:translate-x-0',
          sidebarOpen ? 'w-64 translate-x-0' : 'w-16 -translate-x-full md:translate-x-0',
        )}
        style={{ backgroundColor: '#1E3A5F' }}
      >
        {/* Logo */}
        <div className={cn('flex items-center h-16 border-b border-white/10 flex-shrink-0', sidebarOpen ? 'px-5 gap-3' : 'justify-center px-0')}>
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">R</span>
          </div>
          {sidebarOpen && (
            <span className="font-bold text-lg text-white tracking-tight">Roofly</span>
          )}
        </div>

        {/* Plan + Trial */}
        {sidebarOpen && (
          <div className="px-4 pt-3 pb-2 border-b border-white/10 space-y-1.5">
            <PlanBadge />
            <TrialBadge />
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isMessages = item.to === '/messages'
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={!sidebarOpen ? t(item.label) : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-lg transition-all duration-150 text-sm font-medium relative',
                    sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5',
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full" />
                    )}
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />
                    {sidebarOpen && <span>{t(item.label)}</span>}
                    {isMessages && unreadMessages > 0 && (
                      <span className="ml-auto bg-orange-400 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                        {unreadMessages}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-white/10 space-y-0.5">
          {bottomItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={!sidebarOpen ? t(item.label) : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-lg transition-all duration-150 text-sm font-medium',
                    sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5',
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon style={{ width: 18, height: 18 }} className="flex-shrink-0" />
                {sidebarOpen && <span>{t(item.label)}</span>}
              </NavLink>
            )
          })}
          <button
            onClick={() => void logout()}
            title={!sidebarOpen ? t('auth.logout') : undefined}
            className={cn(
              'flex items-center rounded-lg w-full transition-all duration-150 text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white',
              sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5',
            )}
          >
            <LogOut style={{ width: 18, height: 18 }} className="flex-shrink-0" />
            {sidebarOpen && <span>{t('auth.logout')}</span>}
          </button>

          {/* Collapse toggle */}
          <button
            onClick={toggleSidebar}
            className={cn(
              'hidden md:flex items-center rounded-lg w-full transition-all duration-150 text-sm text-white/40 hover:bg-white/10 hover:text-white mt-2',
              sidebarOpen ? 'gap-3 px-3 py-2' : 'justify-center py-2',
            )}
          >
            {sidebarOpen ? (
              <>
                <ChevronLeft style={{ width: 16, height: 16 }} />
                <span className="text-xs">Réduire</span>
              </>
            ) : (
              <ChevronRight style={{ width: 16, height: 16 }} />
            )}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200/80 h-16 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
          <button
            onClick={toggleSidebar}
            className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <LanguageSwitcher />

            {/* Notification bell */}
            <button
              onClick={() => navigate('/messages')}
              className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
              )}
            </button>

            {/* User */}
            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-none">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-none">{user?.plan}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <PwaInstallBanner />
    </div>
  )
}
