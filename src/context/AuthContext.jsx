// src/context/AuthContext.jsx
// ─────────────────────────────────────────────────────────────
// Manages the Supabase auth session for the entire app.
//
// HOW IT WORKS:
//   1. On mount, checks if there's an existing session in localStorage
//   2. Listens for auth state changes (login, logout, token refresh)
//   3. Provides { user, session, loading, signOut } to all components
//
// USAGE in any component:
//   import { useAuth } from '@/context/AuthContext'
//   const { user, signOut } = useAuth()
//
// The session.access_token is the JWT that goes into every
// API request to the FastAPI backend.
// ─────────────────────────────────────────────────────────────

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession]   = useState(null)   // full Supabase session
  const [user, setUser]         = useState(null)   // the user object
  const [loading, setLoading]   = useState(true)   // true while checking session

  useEffect(() => {
    // 1. Check for existing session on first load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // 2. Listen for any auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    // Cleanup the listener when the component unmounts
    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    // session and user will be set to null by the onAuthStateChange listener
  }

  return (
    <AuthCtx.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
