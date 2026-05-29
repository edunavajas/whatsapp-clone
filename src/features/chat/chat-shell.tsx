import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/app/providers'
import { getRooms, getMessages, sendMessage, deleteRoom } from './api'
import { useRoomSubscription } from './use-room-subscription'
import { RoomList } from './room-list'
import { RoomCreateDialog } from './room-create-dialog'
import { MessageList } from './message-list'
import { MessageComposer } from './message-composer'
import type { Room, Message } from './api'

export function ChatShell() {
  const { user, signOut } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [activeRoom, setActiveRoom] = useState<Room | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoadingRooms, setIsLoadingRooms] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [error, setError] = useState('')

  // Fetch rooms on mount
  useEffect(() => {
    async function loadRooms() {
      setIsLoadingRooms(true)
      const { data, error } = await getRooms()
      setIsLoadingRooms(false)

      if (error) {
        setError('Failed to load rooms')
        return
      }

      if (data) {
        setRooms(data)
        // Auto-select first room or default room
        const defaultRoom = data.find((r) => r.is_default)
        if (defaultRoom) {
          setActiveRoom(defaultRoom)
        } else if (data.length > 0) {
          setActiveRoom(data[0])
        }
      }
    }

    void loadRooms()
  }, [])

  // Fetch messages when active room changes
  useEffect(() => {
    if (!activeRoom) {
      setMessages([])
      return
    }

    async function loadMessages() {
      setIsLoadingMessages(true)
      setError('')
      const { data, error } = await getMessages(activeRoom!.id)
      setIsLoadingMessages(false)

      if (error) {
        setError('Failed to load messages')
        return
      }

      setMessages(data || [])
    }

    void loadMessages()
  }, [activeRoom?.id])

  // Handle new messages from realtime subscription
  const handleNewMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      // Deduplicate by id
      if (prev.some((m) => m.id === message.id)) {
        return prev
      }
      return [...prev, message]
    })
  }, [])

  // Subscribe to realtime messages for active room
  useRoomSubscription({
    roomId: activeRoom?.id ?? null,
    onMessage: handleNewMessage,
  })

  const handleSendMessage = async (body: string) => {
    if (!activeRoom) return

    setIsSending(true)
    const { data, error } = await sendMessage(activeRoom.id, body)
    setIsSending(false)

    if (error) {
      setError('Failed to send message')
      return
    }

    if (data) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) {
          return prev
        }
        return [...prev, data]
      })
    }
  }

  const handleRoomCreated = useCallback((room: Room) => {
    setRooms((prev) => [...prev, room])
    setActiveRoom(room)
  }, [])

  const handleDeleteRoom = useCallback(async (room: Room) => {
    const { error } = await deleteRoom(room.id)
    if (error) {
      setError('Failed to delete room')
      return
    }
    setRooms((prev) => prev.filter((r) => r.id !== room.id))
    if (activeRoom?.id === room.id) {
      const defaultRoom = rooms.find((r) => r.is_default && r.id !== room.id)
      setActiveRoom(defaultRoom || rooms.find((r) => r.id !== room.id) || null)
    }
  }, [activeRoom, rooms])

  return (
    <div className="flex h-screen bg-brand-teal-deep">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-r border-hairline-dark lg:w-80">
        <RoomList
          rooms={rooms}
          activeRoomId={activeRoom?.id ?? null}
          currentUserId={user?.id ?? null}
          onRoomSelect={setActiveRoom}
          onCreateRoomClick={() => setIsCreateDialogOpen(true)}
          onDeleteRoom={handleDeleteRoom}
          isLoading={isLoadingRooms}
        />
      </aside>

      {/* Main Chat Area */}
      <main className="flex flex-1 flex-col bg-white">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-hairline bg-white px-4 py-3.5 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-green shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-on-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-ink">Public Chat</h1>
              {activeRoom && (
                <p className="text-xs font-medium text-brand-green">{activeRoom.name}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <>
                <span className="hidden max-w-[200px] truncate text-sm text-steel sm:inline">
                  {user.email}
                </span>
                <button
                  onClick={() => signOut()}
                  className="rounded-pill border border-hairline bg-white px-4 py-2 text-xs font-semibold text-steel transition-all hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </header>

        {/* Error Banner */}
        {error && (
          <div className="flex items-center justify-between border-b border-red-200 bg-red-50 px-4 py-2.5">
            <span className="text-sm font-medium text-red-700">{error}</span>
            <button
              onClick={() => setError('')}
              className="rounded-md px-2 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Messages */}
        <MessageList messages={messages} isLoading={isLoadingMessages} />

        {/* Composer */}
        <MessageComposer onSend={handleSendMessage} isLoading={isSending} />
      </main>

      {/* Create Room Dialog */}
      <RoomCreateDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onRoomCreated={handleRoomCreated}
      />
    </div>
  )
}
