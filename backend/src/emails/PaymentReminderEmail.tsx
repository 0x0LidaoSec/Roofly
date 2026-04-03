import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
} from '@react-email/components'
import React from 'react'

interface PaymentReminderEmailProps {
  tenantName: string
  ownerName: string
  propertyName: string
  amount: number
  currency: string
  dueDate: string
  portalUrl: string
}

export function PaymentReminderEmail({
  tenantName,
  ownerName,
  propertyName,
  amount,
  currency,
  dueDate,
  portalUrl,
}: PaymentReminderEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#F97316', fontSize: 28 }}>Rappel de loyer</Heading>
          <Text>Bonjour {tenantName},</Text>
          <Text>
            Votre loyer pour <strong>{propertyName}</strong> est dû dans 3 jours.
          </Text>
          <Text>
            <strong>Montant :</strong> {amount.toLocaleString('fr-FR')} {currency}<br />
            <strong>Échéance :</strong> {dueDate}<br />
            <strong>Propriétaire :</strong> {ownerName}
          </Text>
          <Button
            href={portalUrl}
            style={{
              backgroundColor: '#F97316',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: 8,
              textDecoration: 'none',
            }}
          >
            Voir mon portail locataire
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>
            Roofly — Gestion immobilière en Afrique
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
