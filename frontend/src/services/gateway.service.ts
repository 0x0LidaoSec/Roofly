import api from './api'

export interface InitiatePaymentResponse {
  gateway: 'CINETPAY' | 'FLUTTERWAVE'
  paymentUrl: string
  transactionId: string
}

export interface GatewayPaymentStatus {
  id: string
  status: string
  method: string | null
  gatewayTransactionId: string | null
  paidAt: string | null
  amount: number
  currency: string
  month: string
}

export const gatewayService = {
  /**
   * Initier un paiement en ligne via CinetPay ou Flutterwave
   */
  initiate: (paymentId: string) =>
    api.post<InitiatePaymentResponse>(`/api/gateway/initiate/${paymentId}`).then((r) => r.data),

  /**
   * Vérifier le statut d'un paiement après redirect
   */
  checkStatus: (paymentId: string) =>
    api.get<GatewayPaymentStatus>(`/api/gateway/status/${paymentId}`).then((r) => r.data),
}
