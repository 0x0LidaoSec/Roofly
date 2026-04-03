import { Html, Head, Body, Container, Heading, Text, Hr } from '@react-email/components'
import React from 'react'

interface ReportReceivedEmailProps {
  reporterName: string
  reportType: string
  reportId: string
}

export function ReportReceivedEmail({ reporterName, reportType, reportId }: ReportReceivedEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Signalement reçu</Heading>
          <Text>Bonjour {reporterName},</Text>
          <Text>Votre signalement de type <strong>{reportType}</strong> a bien été reçu et sera examiné par notre équipe dans les plus brefs délais.</Text>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>Référence : #{reportId.slice(-8).toUpperCase()}</Text>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
