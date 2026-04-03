import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send, MessageSquare } from 'lucide-react'
import { messagingService } from '../../services/messaging.service'
import { useAuthStore } from '../../store/authStore'
import type { Conversation, Message } from '../../types'

function ConversationItem({ conv, selected, onClick }: { conv: Conversation; selected: boolean; onClick: () => void }) {
  const user = useAuthStore((s) => s.user)
  const other = conv.participants.find((p) => p.id !== user?.id) ?? conv.participants[0]

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${selected ? 'bg-[#1E3A5F]/5' : ''}`}
    >
      <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
        {other?.firstName?.[0]}{other?.lastName?.[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 text-sm truncate">{other?.firstName} {other?.lastName}</p>
        <p className="text-xs text-gray-400 truncate">{conv.lastMessage?.content ?? 'Pas de message'}</p>
      </div>
      {(conv.unreadCount ?? 0) > 0 && (
        <span className="bg-[#F97316] text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold flex-shrink-0">
          {conv.unreadCount}
        </span>
      )}
    </button>
  )
}

function MessageBubble({ msg, isMine }: { msg: Message; isMine: boolean }) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2.5`}>
      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${isMine ? 'bg-[#1E3A5F] text-white rounded-br-sm' : 'bg-white text-gray-900 shadow-sm border border-gray-100 rounded-bl-sm'}`}>
        <p>{msg.content}</p>
        <p className={`text-[10px] mt-1 ${isMine ? 'text-white/50' : 'text-gray-300'}`}>
          {new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}

export default function MessagingPage() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: conversations = [], isLoading: loadingConvs } = useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: messagingService.getConversations,
    refetchInterval: 8000,
  })

  const { data: messages = [], isLoading: loadingMsgs } = useQuery<Message[]>({
    queryKey: ['messages', selectedId],
    queryFn: () => messagingService.getMessages(selectedId!),
    enabled: !!selectedId,
    refetchInterval: 5000,
  })

  const sendMutation = useMutation({
    mutationFn: () => messagingService.sendMessage(selectedId!, text.trim()),
    onSuccess: () => {
      setText('')
      queryClient.invalidateQueries({ queryKey: ['messages', selectedId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })

  useEffect(() => {
    if (!selectedId && conversations.length > 0) {
      setSelectedId(conversations[0].id)
    }
  }, [conversations, selectedId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim() || !selectedId) return
    sendMutation.mutate()
  }

  const selectedConv = conversations.find((c) => c.id === selectedId)
  const otherUser = selectedConv?.participants.find((p) => p.id !== user?.id)

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-50 overflow-hidden">
      {/* Liste des conversations */}
      <div className="w-full md:w-72 lg:w-80 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="px-5 py-4 border-b border-gray-100">
          <h1 className="text-lg font-bold text-gray-900">Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="space-y-2 p-4 animate-pulse">
              {[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm">Aucune conversation</p>
            </div>
          ) : (
            conversations.map((c) => (
              <ConversationItem key={c.id} conv={c} selected={c.id === selectedId} onClick={() => setSelectedId(c.id)} />
            ))
          )}
        </div>
      </div>

      {/* Fenetre de chat */}
      <div className="flex-1 flex flex-col hidden md:flex">
        {!selectedId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-400">Selectionnez une conversation</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-white border-b border-gray-100 px-5 py-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold">
                {otherUser?.firstName?.[0]}{otherUser?.lastName?.[0]}
              </div>
              <p className="font-semibold text-gray-900 text-sm">{otherUser?.firstName} {otherUser?.lastName}</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 bg-gray-50/50">
              {loadingMsgs ? (
                <div className="animate-pulse space-y-3">
                  {[...Array(5)].map((_, i) => <div key={i} className={`h-10 bg-gray-100 rounded-2xl ${i % 2 === 0 ? 'w-2/3' : 'w-1/2 ml-auto'}`} />)}
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-sm">Aucun message — commencez la conversation !</p>
                </div>
              ) : (
                messages.map((m) => (
                  <MessageBubble key={m.id} msg={m} isMine={m.senderId === user?.id} />
                ))
              )}
              <div ref={bottomRef} />
            </div>

            {/* Saisie */}
            <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                placeholder="Votre message..."
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
              />
              <button
                onClick={handleSend}
                disabled={!text.trim() || sendMutation.isPending}
                className="w-10 h-10 bg-[#1E3A5F] text-white rounded-xl flex items-center justify-center hover:bg-[#162d4a] transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
