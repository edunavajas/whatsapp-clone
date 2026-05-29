import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { insforge } from '@/lib/insforge'
import type { UserSchema } from '@insforge/sdk'

interface AuthContextValue {
  user: UserSchema | null
  isLoading: boolean
  isAuthenticated: boolean
  refreshUser: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSchema | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const { data, error } = await insforge.auth.getCurrentUser()
    if (!error && data?.user) {
      setUser(data.user)
    } else {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function hydrateAuth() {
      const { data, error } = await insforge.auth.getCurrentUser()
      if (!mounted) return
      setUser(error ? null : (data?.user ?? null))
      setIsLoading(false)
    }

    void hydrateAuth()
    return () => {
      mounted = false
    }
  }, [])

  const signOut = useCallback(async () => {
    await insforge.auth.signOut()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        refreshUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function Providers({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
