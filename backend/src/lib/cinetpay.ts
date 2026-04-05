/**
 * Client CinetPay — API de paiement pour l'Afrique francophone
 * Doc: https://docs.cinetpay.com/api/1/checkout
 */

const CINETPAY_API_URL = 'https://api-checkout.cinetpay.com/v2'

export interface CinetPayInitParams {
  transactionId: string
  amount: number
  currency: string // XOF, XAF, GNF, USD
  description: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  returnUrl: string
  notifyUrl: string
  channels?: string // ALL, MOBILE_MONEY, CREDIT_CARD, WALLET
  metadata?: string
}

export interface CinetPayInitResponse {
  code: string
  message: string
  description: string
  data: {
    payment_token: string
    payment_url: string
  }
}

export interface CinetPayCheckResponse {
  code: string
  message: string
  data: {
    amount: string
    currency: string
    status: string // ACCEPTED, REFUSED, ERROR
    payment_method: string
    description: string
    metadata: string
    operator_id: string
    payment_date: string
  }
}

function getConfig() {
  const apiKey = process.env.CINETPAY_API_KEY
  const siteId = process.env.CINETPAY_SITE_ID
  if (!apiKey || !siteId) {
    throw new Error('CINETPAY_API_KEY et CINETPAY_SITE_ID requis')
  }
  return { apiKey, siteId }
}

/**
 * Initialiser un paiement CinetPay — retourne l'URL de redirection
 */
export async function initPayment(params: CinetPayInitParams): Promise<CinetPayInitResponse> {
  const { apiKey, siteId } = getConfig()

  const body = {
    apikey: apiKey,
    site_id: siteId,
    transaction_id: params.transactionId,
    amount: Math.round(params.amount),
    currency: params.currency,
    description: params.description,
    customer_name: params.customerName,
    customer_email: params.customerEmail,
    customer_phone_number: params.customerPhone ?? '',
    return_url: params.returnUrl,
    notify_url: params.notifyUrl,
    channels: params.channels ?? 'ALL',
    metadata: params.metadata ?? '',
  }

  const res = await fetch(`${CINETPAY_API_URL}/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json() as CinetPayInitResponse

  if (data.code !== '201') {
    throw new Error(`CinetPay init failed: ${data.message} — ${data.description}`)
  }

  return data
}

/**
 * Vérifier le statut d'une transaction CinetPay
 */
export async function checkPaymentStatus(transactionId: string): Promise<CinetPayCheckResponse> {
  const { apiKey, siteId } = getConfig()

  const res = await fetch(`${CINETPAY_API_URL}/payment/check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apikey: apiKey,
      site_id: siteId,
      transaction_id: transactionId,
    }),
  })

  return res.json() as Promise<CinetPayCheckResponse>
}
