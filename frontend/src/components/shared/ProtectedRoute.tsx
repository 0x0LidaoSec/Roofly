import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

interface ProtectedRouteProps {
  children: React.ReactNode
  role?: string | string[]
}

export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (role) {
    const roles = Array.isArray(role) ? role : [role]
    if (!roles.includes(user.role)) {
      // Rediriger vers le bon dashboard selon le rôle réel
      if (user.role === 'ADMIN') return <Navigate to="/admin" replace />
      if (user.role === 'OWNER') return <Navigate to="/dashboard" replace />
      return <Navigate to="/tenant/dashboard" replace />
    }
  }

  return <>{children}</>
}
