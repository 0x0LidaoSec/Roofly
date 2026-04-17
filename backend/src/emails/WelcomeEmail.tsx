import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
  Section,
} from '@react-email/components'

interface WelcomeEmailProps {
  firstName: string
  role: 'OWNER' | 'TENANT'
  dashboardUrl: string
  verificationUrl?: string
}

export function WelcomeEmail({ firstName, role, dashboardUrl, verificationUrl }: WelcomeEmailProps) {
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
            Votre compte {roleLabel} a été créé avec succès. Nous sommes ravis de vous compter parmi nous.
          </Text>

          {verificationUrl && (
            <Section
              style={{
                margin: '20px 0',
                padding: 18,
                backgroundColor: '#fffaf0',
                border: '1px solid #f6e1b8',
                borderRadius: 12,
              }}
            >
              <Text style={{ fontWeight: 600, color: '#92400e', margin: 0, marginBottom: 8 }}>
                Confirmez votre adresse email
              </Text>
              <Text style={{ fontSize: 13, color: '#78350f', margin: 0, marginBottom: 14 }}>
                Pour sécuriser votre compte, cliquez sur le bouton ci-dessous. Le lien expire dans 24 heures.
              </Text>
              <Button
                href={verificationUrl}
                style={{
                  backgroundColor: '#D4AF37',
                  color: '#1E3A5F',
                  padding: '10px 20px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                Confirmer mon email
              </Button>
            </Section>
          )}

          <Text>Vous pouvez également accéder directement à votre tableau de bord :</Text>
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
