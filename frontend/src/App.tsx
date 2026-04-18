import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import * as Sentry from '@sentry/react'
import { useAuthStore } from './store/authStore'

// Remet le scroll en haut a chaque changement de route, et gere les ancres (#listings, etc.)
// Poll via rAF jusqu'a ce que l'element cible existe (utile avec les routes lazy + Suspense).
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      let attempts = 0
      const tryScroll = () => {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else if (attempts++ < 30) {
          requestAnimationFrame(tryScroll)
        }
      }
      requestAnimationFrame(tryScroll)
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [pathname, hash])
  return null
}

// Layouts
const PublicLayout = lazy(() => import('./components/layout/PublicLayout'))
const OwnerLayout = lazy(() => import('./components/layout/OwnerLayout'))
const TenantLayout = lazy(() => import('./components/layout/TenantLayout'))
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'))

// Pages auth
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'))
const AuthCallbackPage = lazy(() => import('./pages/auth/AuthCallbackPage'))

// Pages Owner
const DashboardPage = lazy(() => import('./pages/owner/DashboardPage'))
const PropertiesPage = lazy(() => import('./pages/owner/properties/PropertiesPage'))
const PropertyDetailPage = lazy(() => import('./pages/owner/properties/PropertyDetailPage'))
const PropertyFormPage = lazy(() => import('./pages/owner/properties/PropertyFormPage'))
const TenantsPage = lazy(() => import('./pages/owner/tenants/TenantsPage'))
const TenantDetailPage = lazy(() => import('./pages/owner/tenants/TenantDetailPage'))
const TenantFormPage = lazy(() => import('./pages/owner/tenants/TenantFormPage'))
const LeasesPage = lazy(() => import('./pages/owner/leases/LeasesPage'))
const LeaseDetailPage = lazy(() => import('./pages/owner/leases/LeaseDetailPage'))
const LeaseFormPage = lazy(() => import('./pages/owner/leases/LeaseFormPage'))
const PaymentsPage = lazy(() => import('./pages/owner/payments/PaymentsPage'))
const PaymentDetailPage = lazy(() => import('./pages/owner/payments/PaymentDetailPage'))
const ExpensesPage = lazy(() => import('./pages/owner/expenses/ExpensesPage'))
const ExpenseFormPage = lazy(() => import('./pages/owner/expenses/ExpenseFormPage'))
const OwnerReportsPage = lazy(() => import('./pages/owner/reports/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/owner/settings/SettingsPage'))
const BillingPage = lazy(() => import('./pages/owner/settings/BillingPage'))

// Pages Tenant
const TenantDashboardPage = lazy(() => import('./pages/tenant/TenantDashboardPage'))
const TenantLeasePage = lazy(() => import('./pages/tenant/TenantLeasePage'))
const TenantPaymentsPage = lazy(() => import('./pages/tenant/TenantPaymentsPage'))
const TenantSettingsPage = lazy(() => import('./pages/tenant/TenantSettingsPage'))

// Pages Admin
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))
const AdminUserDetailPage = lazy(() => import('./pages/admin/AdminUserDetailPage'))
const AdminPropertiesPage = lazy(() => import('./pages/admin/AdminPropertiesPage'))
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage'))
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'))
const AdminSubscriptionsPage = lazy(() => import('./pages/admin/AdminSubscriptionsPage'))
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'))

// Pages publiques
const MarketplacePage = lazy(() => import('./pages/marketplace/MarketplacePage'))
const PropertyListingPage = lazy(() => import('./pages/marketplace/PropertyListingPage'))
const PricingPage = lazy(() => import('./pages/pricing/PricingPage'))
const MessagingPage = lazy(() => import('./pages/messaging/MessagingPage'))
const ReportPage = lazy(() => import('./pages/report/ReportPage'))
const TenantPortalPage = lazy(() => import('./pages/portal/TenantPortalPage'))
const BlogPage = lazy(() => import('./pages/blog/BlogPage'))

// Composant de route protégée
function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode
  role?: string | string[]
}) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />
  if (role) {
    const roles = Array.isArray(role) ? role : [role]
    if (!roles.includes(user.role)) return <Navigate to="/" replace />
  }
  return <>{children}</>
}

// Fallback de chargement
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1E3A5F]" />
    </div>
  )
}

function App() {
  return (
    <Sentry.ErrorBoundary
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Une erreur est survenue. Rechargez la page.</p>
        </div>
      }
    >
      <Suspense fallback={<PageLoader />}>
        <ScrollToTop />
        <Routes>
          {/* Routes publiques */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:id" element={<PropertyListingPage />} />
            <Route path="/portal/:token" element={<TenantPortalPage />} />
            <Route path="/blog" element={<BlogPage />} />
          </Route>

          {/* Dashboard Propriétaire */}
          <Route
            element={
              <ProtectedRoute role="OWNER">
                <OwnerLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/new" element={<PropertyFormPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/properties/:id/edit" element={<PropertyFormPage />} />
            <Route path="/tenants" element={<TenantsPage />} />
            <Route path="/tenants/new" element={<TenantFormPage />} />
            <Route path="/tenants/:id" element={<TenantDetailPage />} />
            <Route path="/tenants/:id/edit" element={<TenantFormPage />} />
            <Route path="/leases" element={<LeasesPage />} />
            <Route path="/leases/new" element={<LeaseFormPage />} />
            <Route path="/leases/:id" element={<LeaseDetailPage />} />
            <Route path="/leases/:id/edit" element={<LeaseFormPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/payments/:id" element={<PaymentDetailPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/expenses/new" element={<ExpenseFormPage />} />
            <Route path="/reports" element={<OwnerReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/billing" element={<BillingPage />} />
            <Route path="/messages" element={<MessagingPage />} />
            <Route path="/report" element={<ReportPage />} />
          </Route>

          {/* Dashboard Locataire */}
          <Route
            element={
              <ProtectedRoute role="TENANT">
                <TenantLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/tenant/dashboard" element={<TenantDashboardPage />} />
            <Route path="/tenant/lease" element={<TenantLeasePage />} />
            <Route path="/tenant/payments" element={<TenantPaymentsPage />} />
            <Route path="/tenant/settings" element={<TenantSettingsPage />} />
            <Route path="/tenant/messages" element={<MessagingPage />} />
            <Route path="/tenant/report" element={<ReportPage />} />
          </Route>

          {/* Dashboard Admin */}
          <Route
            element={
              <ProtectedRoute role="ADMIN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
            <Route path="/admin/properties" element={<AdminPropertiesPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Redirection racine */}
          <Route path="/" element={<Navigate to="/marketplace" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Sentry.ErrorBoundary>
  )
}

export default App
