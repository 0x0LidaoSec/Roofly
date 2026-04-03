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

interface ResetPasswordEmailProps {
  firstName: string
  resetUrl: string
}

export function ResetPasswordEmail({ firstName, resetUrl }: ResetPasswordEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Réinitialisation du mot de passe</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>
            Vous avez demandé à réinitialiser votre mot de passe. Ce lien expire dans <strong>1 heure</strong>.
          </Text>
          <Button
            href={resetUrl}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: 8,
              textDecoration: 'none',
            }}
          >
            Réinitialiser mon mot de passe
          </Button>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
          </Text>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>
            Roofly — Gestion immobilière en Afrique
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
