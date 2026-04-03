import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentsService, type CreatePaymentData } from '../services/payments.service'

export function usePayments(filters?: { status?: string; month?: string; leaseId?: string }) {
  return useQuery({
    queryKey: ['payments', filters],
    queryFn: () => paymentsService.getAll(filters),
  })
}

export function usePaymentStats() {
  return useQuery({
    queryKey: ['payments', 'stats'],
    queryFn: paymentsService.getStats,
  })
}

export function usePayment(id: string) {
  return useQuery({
    queryKey: ['payments', id],
    queryFn: () => paymentsService.getById(id),
    enabled: !!id,
  })
}

export function useCreatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreatePaymentData) => paymentsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdatePaymentStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status: string; paidAt?: string; method?: string } }) =>
      paymentsService.updateStatus(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeletePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => paymentsService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  })
}
