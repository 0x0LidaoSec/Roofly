import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Section,
  Hr,
} from '@react-email/components'

interface ResetPasswordEmailProps {
  firstName: string
  code: string
}

export function ResetPasswordEmail({ firstName, code }: ResetPasswordEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Réinitialisation du mot de passe</Heading>
          <Text>Bonjour {firstName},</Text>
          <Text>
            Voici votre code de vérification à 6 chiffres. Il expire dans <strong>15 minutes</strong>.
          </Text>
          <Section
            style={{
              textAlign: 'center',
              margin: '28px 0',
              padding: '20px 16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: 12,
            }}
          >
            <Text
              style={{
                fontSize: 36,
                fontWeight: 700,
                letterSpacing: 12,
                color: '#1E3A5F',
                margin: 0,
                fontFamily: 'monospace',
              }}
            >
              {code}
            </Text>
          </Section>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            Saisissez ce code sur la page de réinitialisation pour continuer. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email — votre mot de passe reste inchangé.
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
