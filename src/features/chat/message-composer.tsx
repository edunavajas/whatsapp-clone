import { useState, useRef } from 'react'

interface MessageComposerProps {
  onSend: (body: string) => void
  isLoading: boolean
}

export function MessageComposer({ onSend, isLoading }: MessageComposerProps) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    onSend(trimmed)
    setText('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-hairline bg-white px-4 py-3">
      <div className="flex items-end gap-2">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
          disabled={isLoading}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-input border border-hairline bg-gray-50 px-4 py-2.5 text-sm text-ink placeholder-steel outline-none transition-all focus:border-brand-green focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,237,100,0.15)] disabled:cursor-not-allowed disabled:opacity-50"
          style={{ height: 'auto' }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement
            target.style.height = 'auto'
            target.style.height = target.scrollHeight + 'px'
          }}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !text.trim()}
          className="flex h-11 shrink-0 items-center justify-center rounded-pill bg-brand-green px-5 text-sm font-semibold text-on-primary transition-all hover:bg-brand-green-dark hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" />
          ) : (
            <>
              <span className="hidden sm:inline">Send</span>
              <svg className="h-4 w-4 sm:ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
