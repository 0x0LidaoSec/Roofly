import api from './api'

export const adminService = {
  getStats: () => api.get('/api/admin/stats').then((r) => r.data),
  getAnalytics: () => api.get('/api/admin/analytics').then((r) => r.data),
  getUsers: (params?: { role?: string; plan?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/api/admin/users', { params }).then((r) => r.data),
  getUserById: (id: string) => api.get(`/api/admin/users/${id}`).then((r) => r.data),
  updateUserRole: (id: string, role: string) =>
    api.patch(`/api/admin/users/${id}/role`, { role }).then((r) => r.data),
  updateUserPlan: (id: string, plan: string, note?: string) =>
    api.patch(`/api/admin/users/${id}/plan`, { plan, note }).then((r) => r.data),
  activateTrial: (id: string, data: { trialPlan: string; trialDays: number; note?: string; forceOverride?: boolean }) =>
    api.post(`/api/admin/users/${id}/trial`, data).then((r) => r.data),
  revokeTrial: (id: string) => api.delete(`/api/admin/users/${id}/trial`).then((r) => r.data),
  toggleUserActive: (id: string) => api.patch(`/api/admin/users/${id}/active`).then((r) => r.data),
  getAllProperties: () => api.get('/api/admin/properties').then((r) => r.data),
  getAllPayments: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/api/admin/payments', { params }).then((r) => r.data),
  getAllReports: () => api.get('/api/admin/reports').then((r) => r.data),
  updateReport: (id: string, data: { status: string; adminNote?: string }) =>
    api.patch(`/api/admin/reports/${id}`, data).then((r) => r.data),
  getSubscriptions: () => api.get('/api/admin/subscriptions').then((r) => r.data),
}
