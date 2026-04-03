import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface PaymentReceivedEmailProps {
  ownerName: string
  tenantName: string
  propertyName: string
  amount: number
  currency: string
  month: string
  receiptUrl?: string
}

export function PaymentReceivedEmail({ ownerName, tenantName, propertyName, amount, currency, month, receiptUrl }: PaymentReceivedEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#22C55E', fontSize: 28 }}>Paiement reçu ✓</Heading>
          <Text>Bonjour {ownerName},</Text>
          <Text>Un paiement de loyer a été enregistré pour <strong>{propertyName}</strong>.</Text>
          <Text>
            <strong>Locataire :</strong> {tenantName}<br />
            <strong>Mois :</strong> {month}<br />
            <strong>Montant :</strong> {amount.toLocaleString('fr-FR')} {currency}
          </Text>
          {receiptUrl && (
            <Button href={receiptUrl} style={{ backgroundColor: '#22C55E', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
              Voir le reçu
            </Button>
          )}
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
