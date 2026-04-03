import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { expensesService, type CreateExpenseData } from '../services/expenses.service'

export function useExpenses(propertyId?: string) {
  return useQuery({
    queryKey: ['expenses', propertyId],
    queryFn: () => expensesService.getAll(propertyId),
  })
}

export function useCreateExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateExpenseData) => expensesService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  })
}

export function useDeleteExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => expensesService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  })
}
