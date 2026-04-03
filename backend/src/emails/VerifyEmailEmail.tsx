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

interface VerifyEmailEmailProps {
  firstName: string
  verificationUrl: string
}

export function VerifyEmailEmail({ firstName, verificationUrl }: VerifyEmailEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Vérifiez votre email</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>
            Cliquez sur le bouton ci-dessous pour vérifier votre adresse email. Ce lien expire dans <strong>24 heures</strong>.
          </Text>
          <Button
            href={verificationUrl}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: 8,
              textDecoration: 'none',
            }}
          >
            Vérifier mon email
          </Button>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            Si vous n'avez pas créé de compte sur Roofly, ignorez cet email.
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
