import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface TrialExpiringEmailProps {
  firstName: string
  trialPlan: string
  daysLeft: number
  pricingUrl: string
}

export function TrialExpiringEmail({ firstName, trialPlan, daysLeft, pricingUrl }: TrialExpiringEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#F97316', fontSize: 28 }}>⏰ Votre trial expire bientôt</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>Votre trial <strong>{trialPlan}</strong> expire dans <strong>{daysLeft} jour(s)</strong>. Passez à un abonnement payant pour conserver vos accès.</Text>
          <Button href={pricingUrl} style={{ backgroundColor: '#F97316', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
            Voir les offres
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
