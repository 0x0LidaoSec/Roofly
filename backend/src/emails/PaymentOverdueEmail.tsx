import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface PaymentOverdueEmailProps {
  tenantName: string
  propertyName: string
  amount: number
  currency: string
  daysOverdue: number
  portalUrl: string
}

export function PaymentOverdueEmail({ tenantName, propertyName, amount, currency, daysOverdue, portalUrl }: PaymentOverdueEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#EF4444', fontSize: 28 }}>Loyer en retard</Heading>
          <Text>Bonjour {tenantName},</Text>
          <Text>Votre loyer pour <strong>{propertyName}</strong> est en retard de <strong>{daysOverdue} jour(s)</strong>.</Text>
          <Text><strong>Montant dû :</strong> {amount.toLocaleString('fr-FR')} {currency}</Text>
          <Button href={portalUrl} style={{ backgroundColor: '#EF4444', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
            Régulariser ma situation
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
