/**
 * Client Flutterwave — API de paiement pour l'Afrique anglophone
 * Doc: https://developer.flutterwave.com/docs/collecting-payments/standard
 */

const FLW_API_URL = 'https://api.flutterwave.com/v3'

export interface FlutterwaveInitParams {
  txRef: string
  amount: number
  currency: string // NGN, GHS, KES, ZAR, USD, XOF
  customerEmail: string
  customerName: string
  customerPhone?: string
  redirectUrl: string
  meta?: Record<string, string>
  paymentOptions?: string // card, mobilemoney, ussd, banktransfer
}

export interface FlutterwaveInitResponse {
  status: string
  message: string
  data: {
    link: string
  }
}

export interface FlutterwaveVerifyResponse {
  status: string
  message: string
  data: {
    id: number
    tx_ref: string
    flw_ref: string
    amount: number
    currency: string
    charged_amount: number
    status: string // successful, failed, pending
    payment_type: string
    created_at: string
    customer: {
      email: string
      name: string
      phone_number: string
    }
  }
}

function getSecretKey(): string {
  const key = process.env.FLUTTERWAVE_SECRET_KEY
  if (!key) throw new Error('FLUTTERWAVE_SECRET_KEY requis')
  return key
}

/**
 * Initialiser un paiement Flutterwave — retourne le lien de paiement
 */
export async function initPayment(params: FlutterwaveInitParams): Promise<FlutterwaveInitResponse> {
  const body = {
    tx_ref: params.txRef,
    amount: params.amount,
    currency: params.currency,
    redirect_url: params.redirectUrl,
    customer: {
      email: params.customerEmail,
      name: params.customerName,
      phonenumber: params.customerPhone ?? '',
    },
    meta: params.meta ?? {},
    payment_options: params.paymentOptions ?? 'card,mobilemoney,ussd,banktransfer',
    customizations: {
      title: 'Roofly — Paiement de loyer',
      logo: 'https://roofly.app/logo.png',
    },
  }

  const res = await fetch(`${FLW_API_URL}/payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getSecretKey()}`,
    },
    body: JSON.stringify(body),
  })

  const data = await res.json() as FlutterwaveInitResponse

  if (data.status !== 'success') {
    throw new Error(`Flutterwave init failed: ${data.message}`)
  }

  return data
}

/**
 * Vérifier une transaction Flutterwave par ID
 */
export async function verifyTransaction(transactionId: string): Promise<FlutterwaveVerifyResponse> {
  const res = await fetch(`${FLW_API_URL}/transactions/${transactionId}/verify`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
    },
  })

  return res.json() as Promise<FlutterwaveVerifyResponse>
}

/**
 * Vérifier le hash du webhook Flutterwave
 */
export function verifyWebhookHash(webhookHash: string): boolean {
  const secretHash = process.env.FLUTTERWAVE_WEBHOOK_HASH
  if (!secretHash) return false
  return webhookHash === secretHash
}
