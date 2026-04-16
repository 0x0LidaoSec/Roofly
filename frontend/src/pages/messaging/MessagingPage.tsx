import { useState, useEffect, useRef, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, Link } from 'react-router-dom'
import { Send, MessageSquare, Search, ArrowLeft, CheckCheck, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { messagingService } from '../../services/messaging.service'
import { useAuthStore } from '../../store/authStore'
import { useSocket } from '../../hooks/useSocket'
import type { Conversation, Message } from '../../types'

// ─── helpers ────────────────────────────────────────────

export function formatDateDivider(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return "Aujourd'hui"
  if (d.toDateString() === yesterday.toDateString()) return 'Hier'
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatRelative(iso?: string): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'maintenant'
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

// Groupe les messages par auteur pour n'afficher l'avatar qu'une fois
type MessageGroup = { senderId: string; items: Message[]; dateKey: string }

export function groupMessages(messages: Message[]): Array<{ type: 'divider'; label: string } | { type: 'group'; group: MessageGroup }> {
  const result: Array<{ type: 'divider'; label: string } | { type: 'group'; group: MessageGroup }> = []
  let currentDate = ''
  let currentGroup: MessageGroup | null = null

  for (const m of messages) {
    const dayKey = new Date(m.createdAt).toDateString()
    if (dayKey !== currentDate) {
      currentDate = dayKey
      result.push({ type: 'divider', label: formatDateDivider(m.createdAt) })
      currentGroup = null
    }
    if (!currentGroup || currentGroup.senderId !== m.senderId) {
      currentGroup = { senderId: m.senderId, items: [m], dateKey: dayKey }
      result.push({ type: 'group', group: currentGroup })
    } else {
      currentGroup.items.push(m)
    }
  }
  return result
}

// ─── Components ─────────────────────────────────────────

function ConversationItem({
  conv,
  selected,
  onClick,
}: {
  conv: Conversation
  selected: boolean
  onClick: () => void
}) {
  const user = useAuthStore((s) => s.user)
  const other = conv.participants.find((p) => p.id !== user?.id) ?? conv.participants[0]
  const unread = conv.unreadCount ?? 0

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-all border-l-2 ${
        selected
          ? 'bg-[#1E3A5F]/5 border-l-[#1E3A5F]'
          : 'border-l-transparent hover:bg-gray-50'
      }`}
    >
      <div className="relative flex-shrink-0">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1E3A5F] to-[#2a5080] text-white flex items-center justify-center text-xs font-bold shadow-sm">
          {other?.firstName?.[0]}
          {other?.lastName?.[0]}
        </div>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#F97316] border-2 border-white" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <p className="font-semibold text-gray-900 text-sm truncate">
            {other?.firstName} {other?.lastName}
          </p>
          <span className="text-[10px] text-gray-400 flex-shrink-0">
            {formatRelative(conv.lastMessageAt ?? conv.lastMessage?.createdAt)}
          </span>
        </div>
        <p className={`text-xs truncate ${unread > 0 ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
          {conv.lastMessage?.content ?? 'Pas encore de message'}
        </p>
      </div>
    </button>
  )
}

function MessageBubble({
  msg,
  isMine,
  isLast,
  showTime,
}: {
  msg: Message
  isMine: boolean
  isLast: boolean
  showTime: boolean
}) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isLast ? 'mb-0.5' : 'mb-0.5'}`}>
      <div className="max-w-[70%] flex flex-col">
        <div
          className={`px-4 py-2.5 text-sm leading-relaxed break-words ${
            isMine
              ? 'bg-gradient-to-br from-[#1E3A5F] to-[#2a5080] text-white rounded-2xl rounded-br-md shadow-sm'
              : 'bg-white text-gray-900 shadow-sm border border-gray-100 rounded-2xl rounded-bl-md'
          }`}
        >
          <p className="whitespace-pre-wrap">{msg.content}</p>
        </div>
        {showTime && (
          <div className={`flex items-center gap-1 mt-1 px-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
            <span className="text-[10px] text-gray-400">
              {new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            {isMine && (
              msg.isRead ? (
                <CheckCheck className="w-3 h-3 text-[#1E3A5F]" />
              ) : (
                <Check className="w-3 h-3 text-gray-400" />
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-100 rounded-2xl rounded-bl-md shadow-sm inline-flex">
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
    </div>
  )
}

// ─── Main ────────────────────────────────────────────────

export default function MessagingPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const initialConv = params.get('conv')

  const [selectedId, setSelectedId] = useState<string | null>(initialConv)
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const [typingRemote, setTypingRemote] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const socket = useSocket()

  const { data: conversations = [], isLoading: loadingConvs } = useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: messagingService.getConversations,
    refetchInterval: 15000,
  })

  const { data: messages = [], isLoading: loadingMsgs } = useQuery<Message[]>({
    queryKey: ['messages', selectedId],
    queryFn: () => messagingService.getMessages(selectedId!),
    enabled: !!selectedId,
    refetchInterval: 8000,
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => messagingService.sendMessage(selectedId!, content),
    onSuccess: () => {
      setText('')
      queryClient.invalidateQueries({ queryKey: ['messages', selectedId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })

  // Auto-select première conversation si rien n'est sélectionné
  useEffect(() => {
    if (!selectedId && conversations.length > 0) {
      setSelectedId(conversations[0].id)
    }
  }, [conversations, selectedId])

  // Sync query param ↔ state
  useEffect(() => {
    if (selectedId && params.get('conv') !== selectedId) {
      setParams({ conv: selectedId }, { replace: true })
    }
  }, [selectedId, params, setParams])

  // Auto-scroll au dernier message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingRemote])

  // Rejoindre/quitter la room socket
  useEffect(() => {
    if (!socket || !selectedId) return
    socket.emit('conversation:join', selectedId)
    return () => {
      socket.emit('conversation:leave', selectedId)
    }
  }, [socket, selectedId])

  // Écouter les events socket
  useEffect(() => {
    if (!socket || !selectedId) return
    const onNewMsg = () => {
      queryClient.invalidateQueries({ queryKey: ['messages', selectedId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    }
    const onTyping = (payload: { conversationId: string; isTyping: boolean; userId: string }) => {
      if (payload.conversationId === selectedId && payload.userId !== user?.id) {
        setTypingRemote(payload.isTyping)
      }
    }
    socket.on('message:new', onNewMsg)
    socket.on('user:typing', onTyping)
    return () => {
      socket.off('message:new', onNewMsg)
      socket.off('user:typing', onTyping)
    }
  }, [socket, selectedId, queryClient, user?.id])

  // Emit typing (throttled)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const emitTyping = () => {
    if (!socket || !selectedId) return
    socket.emit('user:typing', { conversationId: selectedId, isTyping: true })
    if (typingTimer.current) clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      socket.emit('user:typing', { conversationId: selectedId, isTyping: false })
    }, 1500)
  }

  const handleSend = () => {
    const content = text.trim()
    if (!content || !selectedId) return
    sendMutation.mutate(content)
  }

  const filteredConvs = useMemo(() => {
    if (!search.trim()) return conversations
    const q = search.toLowerCase()
    return conversations.filter((c) => {
      const other = c.participants.find((p) => p.id !== user?.id)
      const name = `${other?.firstName ?? ''} ${other?.lastName ?? ''}`.toLowerCase()
      return name.includes(q) || (c.lastMessage?.content ?? '').toLowerCase().includes(q)
    })
  }, [conversations, search, user?.id])

  const groupedMessages = useMemo(() => groupMessages(messages), [messages])
  const selectedConv = conversations.find((c) => c.id === selectedId)
  const otherUser = selectedConv?.participants.find((p) => p.id !== user?.id)

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#FAFAF8] overflow-hidden">
      {/* ═══ Liste des conversations ═══ */}
      <aside
        className={`${
          selectedId ? 'hidden md:flex' : 'flex'
        } w-full md:w-80 lg:w-96 bg-white border-r border-gray-100 flex-col flex-shrink-0`}
      >
        <div className="px-5 py-4 border-b border-gray-100">
          <h1 className="font-display text-2xl text-gray-900 font-light mb-3">{t('messaging.title')}</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('messaging.searchConversation')}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="space-y-2 p-4 animate-pulse">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-2xl" />
              ))}
            </div>
          ) : filteredConvs.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-gray-500 text-sm font-medium mb-1">
                {search ? t('messaging.noResults') : t('messaging.noConversations')}
              </p>
              {!search && (
                <p className="text-xs text-gray-400">
                  {t('messaging.noConversationDesc')}{' '}
                  <Link to="/marketplace" className="text-[#1E3A5F] font-semibold underline">
                    {t('nav.marketplace')}
                  </Link>
                </p>
              )}
            </div>
          ) : (
            filteredConvs.map((c) => (
              <ConversationItem
                key={c.id}
                conv={c}
                selected={c.id === selectedId}
                onClick={() => setSelectedId(c.id)}
              />
            ))
          )}
        </div>
      </aside>

      {/* ═══ Fenêtre de chat ═══ */}
      <main className={`${selectedId ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
        {!selectedId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#1E3A5F]/5 to-[#D4AF37]/5 flex items-center justify-center mx-auto mb-5">
                <MessageSquare className="w-10 h-10 text-[#1E3A5F]/30" />
              </div>
              <p className="font-display text-xl text-gray-700 font-light">
                {t('messaging.selectConversation')}
              </p>
              <p className="text-gray-400 text-sm mt-1">{t('messaging.startFromMarketplace')}</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="bg-white border-b border-gray-100 px-4 md:px-6 py-3.5 flex items-center gap-3 shadow-sm">
              <button
                onClick={() => setSelectedId(null)}
                className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Retour"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1E3A5F] to-[#2a5080] text-white flex items-center justify-center text-xs font-bold shadow-sm">
                {otherUser?.firstName?.[0]}
                {otherUser?.lastName?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {otherUser?.firstName} {otherUser?.lastName}
                </p>
                <p className="text-[11px] text-gray-400">
                  {typingRemote ? (
                    <span className="text-[#F97316] font-medium">{t('messaging.typing')}</span>
                  ) : (
                    t('messaging.online')
                  )}
                </p>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 bg-gradient-to-b from-[#FAFAF8] to-white">
              {loadingMsgs ? (
                <div className="animate-pulse space-y-3 max-w-2xl mx-auto">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-10 bg-gray-100 rounded-2xl ${
                        i % 2 === 0 ? 'w-2/3' : 'w-1/2 ml-auto'
                      }`}
                    />
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-gray-400 text-sm">{t('messaging.noMessages')}</p>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto">
                  {groupedMessages.map((item, idx) => {
                    if (item.type === 'divider') {
                      return (
                        <div key={`d-${idx}`} className="flex items-center gap-3 my-5">
                          <div className="flex-1 h-px bg-gray-200/70" />
                          <span className="text-[10px] text-gray-400 font-semibold tracking-[0.1em] uppercase">
                            {item.label}
                          </span>
                          <div className="flex-1 h-px bg-gray-200/70" />
                        </div>
                      )
                    }
                    const { group } = item
                    const isMine = group.senderId === user?.id
                    return (
                      <div key={`g-${idx}`} className="mb-4">
                        {group.items.map((m, i) => (
                          <MessageBubble
                            key={m.id}
                            msg={m}
                            isMine={isMine}
                            isLast={i === group.items.length - 1}
                            showTime={i === group.items.length - 1}
                          />
                        ))}
                      </div>
                    )
                  })}
                  {typingRemote && (
                    <div className="flex justify-start mb-4">
                      <TypingIndicator />
                    </div>
                  )}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Saisie */}
            <footer className="bg-white border-t border-gray-100 px-4 md:px-6 py-3.5">
              <div className="max-w-2xl mx-auto flex items-end gap-3">
                <textarea
                  ref={inputRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value)
                    emitTyping()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder={t('messaging.writePlaceholder')}
                  rows={1}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300 resize-none max-h-32"
                />
                <button
                  onClick={handleSend}
                  disabled={!text.trim() || sendMutation.isPending}
                  className="w-11 h-11 bg-gradient-to-br from-[#1E3A5F] to-[#2a5080] text-white rounded-full flex items-center justify-center hover:shadow-lg hover:shadow-[#1E3A5F]/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                  aria-label="Envoyer"
                >
                  {sendMutation.isPending ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </footer>
          </>
        )}
      </main>
    </div>
  )
}
