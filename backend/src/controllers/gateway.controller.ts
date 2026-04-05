/**
 * Contrôleur de passerelles de paiement — CinetPay + Flutterwave
 * Gère l'initiation de paiement et les webhooks de confirmation
 */
import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import * as cinetpay from '../lib/cinetpay'
import * as flutterwave from '../lib/flutterwave'
import { sendTelegramNotification } from '../lib/telegram'

// Pays francophones → CinetPay, anglophones → Flutterwave
const CINETPAY_COUNTRIES = ['BJ', 'BF', 'CM', 'CI', 'GN', 'ML', 'NE', 'SN', 'TG',
  'Bénin', 'Burkina Faso', 'Cameroun', "Côte d'Ivoire", 'Guinée', 'Mali', 'Niger', 'Sénégal', 'Togo']

function selectGateway(country: string): 'CINETPAY' | 'FLUTTERWAVE' {
  return CINETPAY_COUNTRIES.some((c) => country.toLowerCase().includes(c.toLowerCase()))
    ? 'CINETPAY'
    : 'FLUTTERWAVE'
}

function getBaseUrl(): string {
  return process.env.FRONTEND_URL ?? 'http://localhost:5173'
}

function getApiUrl(): string {
  return process.env.API_URL ?? process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'http://localhost:3001'
}

// ─── POST /api/gateway/initiate/:paymentId ──────────────────
// Le locataire initie un paiement en ligne

export async function initiatePayment(req: Request, res: Response): Promise<void> {
  try {
    const { paymentId } = req.params
    const userId = req.user!.id

    // Récupérer le paiement avec les infos du bail et du locataire
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        status: { in: ['PENDING', 'LATE'] },
      },
      include: {
        tenant: true,
        lease: {
          include: {
            property: true,
            owner: { select: { id: true, country: true } },
          },
        },
      },
    })

    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable ou déjà payé' })
      return
    }

    // Vérifier que le locataire est bien lié à ce paiement
    const tenant = payment.tenant
    if (tenant.userId && tenant.userId !== userId) {
      res.status(403).json({ error: 'Accès non autorisé à ce paiement' })
      return
    }

    // Sélectionner la passerelle selon le pays du propriétaire
    const ownerCountry = payment.lease.owner.country
    const gateway = selectGateway(ownerCountry)

    // Générer un ID de transaction unique
    const txId = `RFLY-${payment.id}-${Date.now()}`

    const baseUrl = getBaseUrl()
    const apiUrl = getApiUrl()

    if (gateway === 'CINETPAY') {
      const result = await cinetpay.initPayment({
        transactionId: txId,
        amount: payment.amount,
        currency: payment.currency,
        description: `Loyer ${payment.month} — ${payment.lease.property.name}`,
        customerName: `${tenant.firstName} ${tenant.lastName}`,
        customerEmail: tenant.email ?? '',
        customerPhone: tenant.phone,
        returnUrl: `${baseUrl}/tenant/payments?status=callback`,
        notifyUrl: `${apiUrl}/api/gateway/webhook/cinetpay`,
        metadata: JSON.stringify({ paymentId: payment.id }),
      })

      // Stocker le txId dans le paiement
      await prisma.payment.update({
        where: { id: payment.id },
        data: { gatewayTransactionId: txId, method: 'CINETPAY' },
      })

      res.json({
        gateway: 'CINETPAY',
        paymentUrl: result.data.payment_url,
        transactionId: txId,
      })
    } else {
      const result = await flutterwave.initPayment({
        txRef: txId,
        amount: payment.amount,
        currency: payment.currency,
        customerEmail: tenant.email ?? `${tenant.phone}@roofly.app`,
        customerName: `${tenant.firstName} ${tenant.lastName}`,
        customerPhone: tenant.phone,
        redirectUrl: `${baseUrl}/tenant/payments?status=callback&gateway=flutterwave`,
        meta: { paymentId: payment.id },
      })

      await prisma.payment.update({
        where: { id: payment.id },
        data: { gatewayTransactionId: txId, method: 'FLUTTERWAVE' },
      })

      res.json({
        gateway: 'FLUTTERWAVE',
        paymentUrl: result.data.link,
        transactionId: txId,
      })
    }
  } catch (error) {
    console.error('Gateway init error:', error)
    res.status(500).json({ error: 'Erreur lors de l\'initiation du paiement' })
  }
}

// ─── POST /api/gateway/webhook/cinetpay ─────────────────────
// Webhook appelé par CinetPay après un paiement

export async function cinetpayWebhook(req: Request, res: Response): Promise<void> {
  try {
    const { cpm_trans_id } = req.body as { cpm_trans_id?: string }

    if (!cpm_trans_id) {
      res.status(400).json({ error: 'Transaction ID manquant' })
      return
    }

    // Vérifier le statut auprès de CinetPay
    const check = await cinetpay.checkPaymentStatus(cpm_trans_id)

    // Trouver le paiement correspondant
    const payment = await prisma.payment.findFirst({
      where: { gatewayTransactionId: cpm_trans_id },
      include: {
        tenant: true,
        lease: { include: { property: true, owner: true } },
      },
    })

    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }

    if (check.data.status === 'ACCEPTED') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          method: 'CINETPAY',
        },
      })

      // Créer une notification pour le propriétaire
      await prisma.notification.create({
        data: {
          type: 'PAYMENT_RECEIVED',
          channel: 'IN_APP',
          userId: payment.lease.owner.id,
          payload: {
            paymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            tenantName: `${payment.tenant.firstName} ${payment.tenant.lastName}`,
            propertyName: payment.lease.property.name,
            month: payment.month,
          },
        },
      })

      // Notification Telegram à l'admin
      await sendTelegramNotification(
        `💰 Paiement reçu via CinetPay\n` +
        `Montant: ${payment.amount} ${payment.currency}\n` +
        `Locataire: ${payment.tenant.firstName} ${payment.tenant.lastName}\n` +
        `Bien: ${payment.lease.property.name}\n` +
        `Mois: ${payment.month}`,
      ).catch(() => {})
    } else if (check.data.status === 'REFUSED' || check.data.status === 'ERROR') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      })
    }

    // CinetPay attend un 200
    res.status(200).json({ status: 'ok' })
  } catch (error) {
    console.error('CinetPay webhook error:', error)
    res.status(500).json({ error: 'Erreur webhook' })
  }
}

// ─── POST /api/gateway/webhook/flutterwave ──────────────────
// Webhook appelé par Flutterwave après un paiement

export async function flutterwaveWebhook(req: Request, res: Response): Promise<void> {
  try {
    // Vérifier le hash secret
    const signature = req.headers['verif-hash'] as string
    if (!flutterwave.verifyWebhookHash(signature)) {
      res.status(401).json({ error: 'Signature invalide' })
      return
    }

    const { data } = req.body as { data?: { tx_ref?: string; id?: number; status?: string } }

    if (!data?.tx_ref || !data?.id) {
      res.status(400).json({ error: 'Données manquantes' })
      return
    }

    // Vérifier la transaction côté Flutterwave
    const verification = await flutterwave.verifyTransaction(String(data.id))

    const payment = await prisma.payment.findFirst({
      where: { gatewayTransactionId: data.tx_ref },
      include: {
        tenant: true,
        lease: { include: { property: true, owner: true } },
      },
    })

    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }

    if (
      verification.data.status === 'successful' &&
      verification.data.amount >= payment.amount &&
      verification.data.currency === payment.currency
    ) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          method: 'FLUTTERWAVE',
        },
      })

      // Notification in-app pour le propriétaire
      await prisma.notification.create({
        data: {
          type: 'PAYMENT_RECEIVED',
          channel: 'IN_APP',
          userId: payment.lease.owner.id,
          payload: {
            paymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            tenantName: `${payment.tenant.firstName} ${payment.tenant.lastName}`,
            propertyName: payment.lease.property.name,
            month: payment.month,
          },
        },
      })

      await sendTelegramNotification(
        `💰 Paiement reçu via Flutterwave\n` +
        `Montant: ${payment.amount} ${payment.currency}\n` +
        `Locataire: ${payment.tenant.firstName} ${payment.tenant.lastName}\n` +
        `Bien: ${payment.lease.property.name}\n` +
        `Mois: ${payment.month}`,
      ).catch(() => {})
    } else {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      })
    }

    res.status(200).json({ status: 'ok' })
  } catch (error) {
    console.error('Flutterwave webhook error:', error)
    res.status(500).json({ error: 'Erreur webhook' })
  }
}

// ─── GET /api/gateway/status/:paymentId ─────────────────────
// Vérifier le statut d'un paiement après redirect

export async function checkGatewayStatus(req: Request, res: Response): Promise<void> {
  try {
    const { paymentId } = req.params

    const payment = await prisma.payment.findFirst({
      where: { id: paymentId },
      select: {
        id: true,
        status: true,
        method: true,
        gatewayTransactionId: true,
        paidAt: true,
        amount: true,
        currency: true,
        month: true,
      },
    })

    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }

    // Si en attente et qu'on a un txId, vérifier côté gateway
    if (payment.status === 'PENDING' && payment.gatewayTransactionId) {
      if (payment.method === 'CINETPAY') {
        const check = await cinetpay.checkPaymentStatus(payment.gatewayTransactionId)
        if (check.data.status === 'ACCEPTED') {
          const updated = await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'PAID', paidAt: new Date() },
          })
          res.json(updated)
          return
        }
      }
    }

    res.json(payment)
  } catch (error) {
    console.error('Gateway status check error:', error)
    res.status(500).json({ error: 'Erreur lors de la vérification' })
  }
}
