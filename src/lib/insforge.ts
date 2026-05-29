import { createClient } from '@insforge/sdk'
import type { InsForgeClient } from '@insforge/sdk'

const baseUrl = import.meta.env.VITE_INSFORGE_URL
const anonKey = import.meta.env.VITE_INSFORGE_ANON_KEY

if (!baseUrl || !anonKey) {
  throw new Error(
    'Missing InsForge environment variables. ' +
    'Ensure VITE_INSFORGE_URL and VITE_INSFORGE_ANON_KEY are set in your .env file.'
  )
}

export const insforge: InsForgeClient = createClient({
  baseUrl,
  anonKey,
})

export type { InsForgeClient }
