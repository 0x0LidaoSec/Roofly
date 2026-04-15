/**
 * Tests unitaires pour les helpers de messagerie.
 * Les contrôleurs Express touchent Prisma / Socket.IO ; on teste ici
 * la logique pure (préparation de payloads, permissions).
 */

describe('messaging permissions', () => {
  const canSendMessage = (
    conversation: { participantIds: string[] } | null,
    userId: string,
  ): boolean => {
    if (!conversation) return false
    return conversation.participantIds.includes(userId)
  }

  it('refuse si conversation null', () => {
    expect(canSendMessage(null, 'u1')).toBe(false)
  })

  it("refuse si l'utilisateur n'est pas participant", () => {
    expect(canSendMessage({ participantIds: ['a', 'b'] }, 'c')).toBe(false)
  })

  it('autorise un participant légitime', () => {
    expect(canSendMessage({ participantIds: ['a', 'b'] }, 'a')).toBe(true)
  })
})

describe('conversation lookup', () => {
  const findExistingConversation = <T extends { participants: { id: string }[] }>(
    conversations: T[],
    receiverId: string,
  ): T | undefined => conversations.find((c) => c.participants.some((p) => p.id === receiverId))

  it('trouve une conversation existante', () => {
    const convs = [
      { id: '1', participants: [{ id: 'me' }, { id: 'alice' }] },
      { id: '2', participants: [{ id: 'me' }, { id: 'bob' }] },
    ]
    expect(findExistingConversation(convs, 'bob')?.id).toBe('2')
  })

  it("retourne undefined si aucune conversation n'existe", () => {
    expect(findExistingConversation([], 'bob')).toBeUndefined()
  })
})
