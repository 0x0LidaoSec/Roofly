import { describe, it, expect } from 'vitest'
import { formatDateDivider, formatRelative, groupMessages } from './MessagingPage'
import type { Message } from '../../types'

const mkMsg = (id: string, senderId: string, createdAt: string, content = 'msg'): Message =>
  ({ id, senderId, createdAt, content } as unknown as Message)

describe('formatDateDivider', () => {
  it("retourne 'Aujourd'hui' pour une date du jour", () => {
    expect(formatDateDivider(new Date().toISOString())).toBe("Aujourd'hui")
  })

  it("retourne 'Hier' pour la veille", () => {
    const y = new Date()
    y.setDate(y.getDate() - 1)
    expect(formatDateDivider(y.toISOString())).toBe('Hier')
  })

  it('retourne une date formatée pour les dates plus anciennes', () => {
    const old = new Date('2024-01-15T10:00:00Z').toISOString()
    const label = formatDateDivider(old)
    expect(label).toMatch(/janvier/)
  })
})

describe('formatRelative', () => {
  it("retourne '' si pas de date", () => {
    expect(formatRelative(undefined)).toBe('')
  })

  it("retourne 'maintenant' pour les tout récents", () => {
    expect(formatRelative(new Date().toISOString())).toBe('maintenant')
  })

  it('retourne les minutes pour < 1h', () => {
    const d = new Date(Date.now() - 5 * 60000).toISOString()
    expect(formatRelative(d)).toBe('5 min')
  })

  it('retourne les heures pour < 24h', () => {
    const d = new Date(Date.now() - 3 * 3600_000).toISOString()
    expect(formatRelative(d)).toBe('3h')
  })
})

describe('groupMessages', () => {
  it('retourne une liste vide pour aucun message', () => {
    expect(groupMessages([])).toEqual([])
  })

  it('groupe les messages consécutifs du même auteur', () => {
    const now = new Date().toISOString()
    const msgs = [
      mkMsg('1', 'a', now),
      mkMsg('2', 'a', now),
      mkMsg('3', 'b', now),
    ]
    const out = groupMessages(msgs)
    // 1 divider + 2 groups (a x2, b x1)
    expect(out.filter((x) => x.type === 'group')).toHaveLength(2)
    expect(out.filter((x) => x.type === 'divider')).toHaveLength(1)
  })

  it("insère un diviseur quand le jour change", () => {
    const today = new Date().toISOString()
    const old = new Date('2024-01-10T10:00:00Z').toISOString()
    const msgs = [mkMsg('1', 'a', old), mkMsg('2', 'a', today)]
    const out = groupMessages(msgs)
    expect(out.filter((x) => x.type === 'divider')).toHaveLength(2)
  })
})
