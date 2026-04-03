import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface TrialActivatedEmailProps {
  firstName: string
  trialPlan: string
  trialDays: number
  trialEndsAt: string
  dashboardUrl: string
}

export function TrialActivatedEmail({ firstName, trialPlan, trialDays, trialEndsAt, dashboardUrl }: TrialActivatedEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#F97316', fontSize: 28 }}>🎁 Trial {trialPlan} activé !</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>Vous bénéficiez maintenant d'un accès <strong>Trial {trialPlan}</strong> pendant <strong>{trialDays} jours</strong>.</Text>
          <Text>Votre trial expire le : <strong>{trialEndsAt}</strong></Text>
          <Button href={dashboardUrl} style={{ backgroundColor: '#F97316', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
            Découvrir les fonctionnalités
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
