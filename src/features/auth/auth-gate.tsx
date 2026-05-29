import { useAuth } from '@/app/providers'
import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'

interface AuthGateProps {
  children: ReactNode
  fallback?: ReactNode
}

export function AuthGate({ children, fallback }: AuthGateProps) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <>
        {fallback || (
          <div className="flex h-screen items-center justify-center bg-brand-teal-deep">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-hairline-dark border-t-brand-green"></div>
              <div className="text-sm font-medium text-on-dark-muted">Loading...</div>
            </div>
          </div>
        )}
      </>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
