import { useState } from 'react'
import { createRoom } from './api'
import type { Room } from './api'

interface RoomCreateDialogProps {
  isOpen: boolean
  onClose: () => void
  onRoomCreated: (room: Room) => void
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function RoomCreateDialog({ isOpen, onClose, onRoomCreated }: RoomCreateDialogProps) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleNameChange = (value: string) => {
    setName(value)
    if (!slug || slug === slugify(name)) {
      setSlug(slugify(value))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedName = name.trim()
    const trimmedSlug = slug.trim()

    if (!trimmedName || !trimmedSlug) {
      setError('Room name and slug are required')
      return
    }

    setIsLoading(true)
    const { data, error: createError } = await createRoom(trimmedName, trimmedSlug)
    setIsLoading(false)

    if (createError) {
      const msg = createError.message || ''
      if (
        msg.includes('duplicate key value violates unique constraint') ||
        msg.includes('idx_chat_rooms_one_custom_per_creator')
      ) {
        setError('You can only create one room. Delete your existing room if you want to create a new one.')
      } else {
        setError(msg || 'Failed to create room')
      }
      return
    }

    if (data) {
      onRoomCreated(data)
      setName('')
      setSlug('')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all">
      <div className="w-full max-w-md rounded-card border border-hairline bg-canvas p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <h2 className="text-2xl font-semibold text-ink">Create New Room</h2>
        <p className="mt-2 text-sm text-mongodb-slate">
          Create a public chat room for everyone to join.
        </p>

        {error && (
          <div className="mt-4 rounded-input border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">
              Room Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., General Chat"
              className="w-full rounded-input border border-hairline bg-white px-4 py-2.5 text-sm text-ink placeholder-steel outline-none transition-all focus:border-brand-green focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,237,100,0.15)]"
              disabled={isLoading}
              autoFocus
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-ink">
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g., general-chat"
              className="w-full rounded-input border border-hairline bg-white px-4 py-2.5 text-sm text-ink placeholder-steel outline-none transition-all focus:border-brand-green focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,237,100,0.15)]"
              disabled={isLoading}
            />
            <p className="mt-1 text-xs text-steel">
              Used in the room URL. Auto-generated from the name.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 rounded-pill border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !name.trim() || !slug.trim()}
              className="flex-1 rounded-pill bg-brand-green px-6 py-3 text-sm font-semibold text-on-primary transition-all hover:bg-brand-green-dark hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
