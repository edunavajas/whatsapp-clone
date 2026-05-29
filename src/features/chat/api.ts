import { insforge } from '@/lib/insforge'

export interface Room {
  id: string
  slug: string
  name: string
  created_by_user_id: string
  is_default: boolean
  created_at: string
}

export interface Message {
  id: string
  room_id: string
  author_user_id: string
  author_name: string
  body: string
  created_at: string
}

export async function getRooms(): Promise<{ data: Room[] | null; error: Error | null }> {
  const { data, error } = await insforge.database
    .from('chat_rooms')
    .select('*')
    .order('created_at', { ascending: true })

  return {
    data: data as Room[] | null,
    error: error ? new Error(error.message) : null,
  }
}

export async function getMessages(
  roomId: string,
  limit = 50
): Promise<{ data: Message[] | null; error: Error | null }> {
  const { data, error } = await insforge.database
    .from('chat_messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(limit)

  return {
    data: (data as Message[] | null)?.reverse() ?? null,
    error: error ? new Error(error.message) : null,
  }
}

export async function createRoom(
  name: string,
  slug: string
): Promise<{ data: Room | null; error: Error | null }> {
  const { data: userData } = await insforge.auth.getCurrentUser()
  const user = userData?.user

  if (!user) {
    return { data: null, error: new Error('Not authenticated') }
  }

  const { data, error } = await insforge.database
    .from('chat_rooms')
    .insert([{ name, slug, created_by_user_id: user.id, is_default: false }])
    .select()
    .single()

  return {
    data: data as Room | null,
    error: error ? new Error(error.message) : null,
  }
}

export async function deleteRoom(
  roomId: string
): Promise<{ error: Error | null }> {
  const { error } = await insforge.database
    .from('chat_rooms')
    .delete()
    .eq('id', roomId)

  return {
    error: error ? new Error(error.message) : null,
  }
}

export async function sendMessage(
  roomId: string,
  body: string
): Promise<{ data: Message | null; error: Error | null }> {
  const { data: userData } = await insforge.auth.getCurrentUser()
  const user = userData?.user

  if (!user) {
    return { data: null, error: new Error('Not authenticated') }
  }

  const { data, error } = await insforge.database
    .from('chat_messages')
    .insert([{ room_id: roomId, body, author_user_id: user.id }])
    .select()
    .single()

  return {
    data: data as Message | null,
    error: error ? new Error(error.message) : null,
  }
}
