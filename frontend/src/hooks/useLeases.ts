import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leasesService, type CreateLeaseData } from '../services/leases.service'

export function useLeases() {
  return useQuery({
    queryKey: ['leases'],
    queryFn: leasesService.getAll,
  })
}

export function useLease(id: string) {
  return useQuery({
    queryKey: ['leases', id],
    queryFn: () => leasesService.getById(id),
    enabled: !!id,
  })
}

export function useCreateLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateLeaseData) => leasesService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leases'] })
      qc.invalidateQueries({ queryKey: ['properties'] }) // statut du bien change
    },
  })
}

export function useUpdateLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateLeaseData> & { status?: string } }) =>
      leasesService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ['leases'] })
      qc.invalidateQueries({ queryKey: ['leases', id] })
      qc.invalidateQueries({ queryKey: ['properties'] })
    },
  })
}

export function useDeleteLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => leasesService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leases'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
    },
  })
}
