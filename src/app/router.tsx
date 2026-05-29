import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { Providers, useAuth } from './providers'
import { AuthGate } from '@/features/auth/auth-gate'
import { LoginPage } from '@/features/auth/login-page'
import { ChatShell } from '@/features/chat/chat-shell'

function AppLayout() {
  return (
    <Providers>
      <Outlet />
    </Providers>
  )
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-brand-teal-deep">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-hairline-dark border-t-brand-green"></div>
          <div className="text-sm font-medium text-on-dark-muted">Loading...</div>
        </div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/chat" replace />
  }

  return <>{children}</>
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <Navigate to="/chat" replace />,
      },
      {
        path: '/login',
        element: (
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        ),
      },
      {
        path: '/chat',
        element: (
          <AuthGate>
            <ChatShell />
          </AuthGate>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/chat" replace />,
      },
    ],
  },
])
