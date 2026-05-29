import { useEffect, useRef, useCallback } from 'react'
import { insforge } from '@/lib/insforge'
import type { Message } from './api'

interface UseRoomSubscriptionOptions {
  roomId: string | null
  onMessage: (message: Message) => void
}

export function useRoomSubscription({ roomId, onMessage }: UseRoomSubscriptionOptions) {
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const handleEvent = useCallback((payload: any) => {
    const message = payload as Message
    if (message?.id && message?.body) {
      onMessageRef.current(message)
    }
  }, [])

  useEffect(() => {
    if (!roomId) return

    let subscribed = false
    const channel = `chat:room:${roomId}`

    async function setupSubscription() {
      try {
        await insforge.realtime.connect()
        const response = await insforge.realtime.subscribe(channel)
        
        if (response.ok) {
          subscribed = true
        } else {
          console.error('Failed to subscribe to channel:', response.error?.message)
        }
      } catch (err) {
        console.error('Realtime connection error:', err)
      }
    }

    void setupSubscription()
    insforge.realtime.on('message_created', handleEvent)

    return () => {
      if (subscribed) {
        insforge.realtime.unsubscribe(channel)
      }
      insforge.realtime.off('message_created', handleEvent)
    }
  }, [roomId, handleEvent])
}
