// app/_layout.tsx
// Root layout — setsart listening to auth changes up QueryClient, auth listener, and routing guard

import { useEffect } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'

const queryClient = new QueryClient()

function AuthGate() {
  const router = useRouter()
  const segments = useSegments()
  const { session, profile, loading } = useAuthStore()

  useAuth() // St

  useEffect(() => {
    if (loading) return

    const inAuth = segments[0] === '(auth)'

    if (!session && !inAuth) {
      router.replace('/(auth)/welcome')
    } else if (session && profile && inAuth) {
      // Route based on role
      if (profile.role === 'provider') {
        router.replace('/(provider)/dashboard')
      } else {
        router.replace('/(needer)/browse')
      }
    } else if (session && !profile && !inAuth) {
      // Logged in but no profile yet → role selection
      router.replace('/(auth)/role-select')
    }
  }, [session, profile, loading])

  return <Slot />
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate />
    </QueryClientProvider>
  )
}
