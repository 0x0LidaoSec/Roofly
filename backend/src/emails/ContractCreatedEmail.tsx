import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface ContractCreatedEmailProps {
  tenantName: string
  ownerName: string
  propertyName: string
  startDate: string
  rentAmount: number
  currency: string
  portalUrl: string
}

export function ContractCreatedEmail({ tenantName, ownerName, propertyName, startDate, rentAmount, currency, portalUrl }: ContractCreatedEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Contrat de location créé</Heading>
          <Text>Bonjour {tenantName},</Text>
          <Text>Un contrat de location a été créé pour vous par <strong>{ownerName}</strong>.</Text>
          <Text>
            <strong>Bien :</strong> {propertyName}<br />
            <strong>Date de début :</strong> {startDate}<br />
            <strong>Loyer mensuel :</strong> {rentAmount.toLocaleString('fr-FR')} {currency}
          </Text>
          <Button href={portalUrl} style={{ backgroundColor: '#1E3A5F', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
            Accéder à mon portail locataire
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
