import { useEffect, useRef } from 'react'
import { useAuth } from '@/app/providers'
import type { Message } from './api'

interface MessageListProps {
  messages: Message[]
  isLoading: boolean
}

function formatTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
    })
  }
}

function groupMessagesByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = []
  let currentDate = ''
  let currentGroup: Message[] = []

  messages.forEach((message) => {
    const date = formatDate(message.created_at)
    if (date !== currentDate) {
      if (currentGroup.length > 0) {
        groups.push({ date: currentDate, messages: currentGroup })
      }
      currentDate = date
      currentGroup = [message]
    } else {
      currentGroup.push(message)
    }
  })

  if (currentGroup.length > 0) {
    groups.push({ date: currentDate, messages: currentGroup })
  }

  return groups
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const { user } = useAuth()
  const bottomRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-brand-green"></div>
          <span className="text-sm text-steel">Loading messages...</span>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-teal">
          <svg className="h-8 w-8 text-brand-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-base font-medium text-ink">No messages yet</p>
          <p className="mt-1 text-sm text-steel">Be the first to start the conversation!</p>
        </div>
      </div>
    )
  }

  const groups = groupMessagesByDate(messages)

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto px-4 py-4">
      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group.date} className="space-y-3">
            <div className="flex items-center justify-center">
              <span className="rounded-full bg-hairline px-3 py-1 text-xs font-medium text-steel">
                {group.date}
              </span>
            </div>
            {group.messages.map((message, index) => {
              const isOwn = message.author_user_id === user?.id
              const showAuthor =
                index === 0 ||
                group.messages[index - 1].author_user_id !== message.author_user_id

              return (
                <div
                  key={message.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] min-w-0 ${isOwn ? 'items-end' : 'items-start'}`}>
                    {showAuthor && !isOwn && (
                      <span className="mb-1 block px-1 text-xs font-semibold text-mongodb-slate">
                        {message.author_name}
                      </span>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2.5 shadow-sm ${
                        isOwn
                          ? 'bg-brand-green text-on-primary rounded-br-md'
                          : 'bg-gray-50 text-ink border border-hairline rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.body}</p>
                    </div>
                    <span className={`mt-1 block px-1 text-xs ${isOwn ? 'text-right' : ''} text-steel`}>
                      {formatTime(message.created_at)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div ref={bottomRef} />
    </div>
  )
}
