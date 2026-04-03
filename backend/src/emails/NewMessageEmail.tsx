import { Html, Head, Body, Container, Heading, Text, Button, Hr } from '@react-email/components'
import React from 'react'

interface NewMessageEmailProps {
  recipientName: string
  senderName: string
  messagePreview: string
  conversationUrl: string
}

export function NewMessageEmail({ recipientName, senderName, messagePreview, conversationUrl }: NewMessageEmailProps) {
  return (
    <Html><Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <Heading style={{ color: '#1E3A5F', fontSize: 28 }}>Nouveau message</Heading>
          <Text>Bonjour {recipientName},</Text>
          <Text><strong>{senderName}</strong> vous a envoyé un message :</Text>
          <Text style={{ backgroundColor: '#f3f4f6', padding: '12px 16px', borderRadius: 8, fontStyle: 'italic' }}>
            "{messagePreview}"
          </Text>
          <Button href={conversationUrl} style={{ backgroundColor: '#1E3A5F', color: '#fff', padding: '12px 24px', borderRadius: 8, textDecoration: 'none' }}>
            Répondre au message
          </Button>
          <Hr />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Roofly — Gestion immobilière en Afrique</Text>
        </Container>
      </Body>
    </Html>
  )
}
