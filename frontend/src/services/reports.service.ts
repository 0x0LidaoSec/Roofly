import api from './api'

export interface CreateReportData {
  type: 'SCAM' | 'FAKE_LISTING' | 'HARASSMENT' | 'PAYMENT_DISPUTE' | 'OTHER'
  description: string
  targetUserId?: string
  targetPropertyId?: string
}

export const reportsService = {
  create: (data: CreateReportData) =>
    api.post<{ id: string; message: string }>('/api/reports', data).then((r) => r.data),
  getMyReports: () => api.get('/api/reports').then((r) => r.data),
}
