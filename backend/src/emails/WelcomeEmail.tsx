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

interface WelcomeEmailProps {
  firstName: string
  role: 'OWNER' | 'TENANT'
  dashboardUrl: string
}

export function WelcomeEmail({ firstName, role, dashboardUrl }: WelcomeEmailProps) {
  const color = role === 'OWNER' ? '#1E3A5F' : '#F97316'
  const roleLabel = role === 'OWNER' ? 'propriétaire' : 'locataire'

  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color, fontSize: 28 }}>Bienvenue sur Roofly 🎉</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>
            Votre compte {roleLabel} a été créé avec succès. Vous pouvez dès maintenant accéder à votre tableau de bord.
          </Text>
          <Button
            href={dashboardUrl}
            style={{
              backgroundColor: color,
              color: '#fff',
              padding: '12px 24px',
              borderRadius: 8,
              textDecoration: 'none',
            }}
          >
            Accéder à mon tableau de bord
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
