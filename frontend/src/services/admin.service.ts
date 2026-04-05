import api from './api'

export const adminService = {
  getStats: () => api.get('/admin/stats').then((r) => r.data),
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data),
  getUsers: (params?: { role?: string; plan?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/admin/users', { params }).then((r) => r.data),
  getUserById: (id: string) => api.get(`/admin/users/${id}`).then((r) => r.data),
  updateUserRole: (id: string, role: string) =>
    api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  updateUserPlan: (id: string, plan: string, note?: string) =>
    api.patch(`/admin/users/${id}/plan`, { plan, note }).then((r) => r.data),
  activateTrial: (id: string, data: { trialPlan: string; trialDays: number; note?: string; forceOverride?: boolean }) =>
    api.post(`/admin/users/${id}/trial`, data).then((r) => r.data),
  revokeTrial: (id: string) => api.delete(`/admin/users/${id}/trial`).then((r) => r.data),
  toggleUserActive: (id: string) => api.patch(`/admin/users/${id}/active`).then((r) => r.data),
  getAllProperties: () => api.get('/admin/properties').then((r) => r.data),
  getAllPayments: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/admin/payments', { params }).then((r) => r.data),
  getAllReports: () => api.get('/admin/reports').then((r) => r.data),
  updateReport: (id: string, data: { status: string; adminNote?: string }) =>
    api.patch(`/admin/reports/${id}`, data).then((r) => r.data),
  getSubscriptions: () => api.get('/admin/subscriptions').then((r) => r.data),
}
