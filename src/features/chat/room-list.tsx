import { useState } from 'react'
import type { Room } from './api'

interface RoomListProps {
  rooms: Room[]
  activeRoomId: string | null
  currentUserId: string | null
  onRoomSelect: (room: Room) => void
  onCreateRoomClick: () => void
  onDeleteRoom: (room: Room) => void
  isLoading: boolean
}

export function RoomList({ rooms, activeRoomId, currentUserId, onRoomSelect, onCreateRoomClick, onDeleteRoom, isLoading }: RoomListProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <>
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-hairline-dark bg-brand-teal-deep p-4 lg:hidden">
        <h2 className="text-lg font-semibold text-on-dark">Rooms</h2>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="rounded-md p-2 text-on-dark-muted hover:bg-brand-teal"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Room List Content */}
      <div className={`flex-1 overflow-y-auto bg-brand-teal-deep ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="hidden items-center justify-between border-b border-hairline-dark bg-brand-teal-deep p-4 lg:flex">
          <h2 className="text-lg font-semibold text-on-dark">Rooms</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-hairline-dark border-t-brand-green"></div>
            <span className="text-xs text-on-dark-muted">Loading rooms...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-teal">
              <svg className="h-6 w-6 text-brand-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-on-dark">No rooms yet</p>
              <p className="mt-1 text-xs text-on-dark-muted">Create the first one!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-0.5 p-2">
            {rooms.map((room) => {
              const canDelete = !room.is_default && room.created_by_user_id === currentUserId

              return (
                <div
                  key={room.id}
                  className={`group flex w-full items-center gap-2 rounded-lg px-3 py-2.5 transition-all ${
                    activeRoomId === room.id
                      ? 'bg-brand-teal text-brand-green'
                      : 'text-on-dark-muted hover:bg-brand-teal/60 hover:text-on-dark'
                  }`}
                >
                  <button
                    onClick={() => {
                      onRoomSelect(room)
                      setIsMobileMenuOpen(false)
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    {/* Active indicator */}
                    <div className={`w-1 h-8 rounded-full transition-all ${
                      activeRoomId === room.id ? 'bg-brand-green' : 'bg-transparent'
                    }`} />
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      activeRoomId === room.id ? 'bg-brand-green/20' : 'bg-brand-teal group-hover:bg-brand-teal'
                    }`}>
                      <span className={`text-sm font-semibold ${
                        activeRoomId === room.id ? 'text-brand-green' : 'text-on-dark-muted'
                      }`}>
                        {room.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {room.name}
                  </div>
                  {room.is_default && (
                    <span className="inline-flex items-center rounded-full bg-brand-green/10 px-2 py-0.5 text-xs font-medium text-brand-green">
                      Default
                    </span>
                  )}
                </div>
                  </button>

                  {canDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteRoom(room)
                      }}
                      className="opacity-0 group-hover:opacity-100 rounded-md p-1.5 text-on-dark-muted transition-all hover:bg-red-500/20 hover:text-red-400"
                      title="Delete room"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <div className="border-t border-hairline-dark p-3">
          <button
            onClick={onCreateRoomClick}
            className="flex w-full items-center justify-center gap-2 rounded-pill border border-brand-green/30 bg-brand-green/10 px-4 py-2.5 text-sm font-semibold text-brand-green transition-all hover:bg-brand-green/20"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Room
          </button>
        </div>
      </div>
    </>
  )
}
