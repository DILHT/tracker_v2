// src/context/ThemeContext.jsx
// ─────────────────────────────────────────────────────────────
// This file manages dark/light mode for the entire app.
//
// HOW IT WORKS:
//   1. On first load, it checks localStorage for a saved preference
//   2. If none saved, it checks the OS setting (prefers-color-scheme)
//   3. It adds or removes class="dark" on <html> element
//   4. Tailwind's dark: classes react to that class automatically
//   5. Any component can call useTheme() to get { dark, toggle }
//
// USAGE in any component:
//   import { useTheme } from '@/context/ThemeContext'
//   const { dark, toggle } = useTheme()
//   <button onClick={toggle}>{dark ? 'Light' : 'Dark'}</button>
// ─────────────────────────────────────────────────────────────

import { createContext, useContext, useEffect, useState } from 'react'

// Create the context — this is what useTheme() returns
const ThemeCtx = createContext(null)

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    // Check localStorage first (user's explicit preference)
    const stored = localStorage.getItem('irt-theme')
    if (stored) return stored === 'dark'
    // Fall back to OS preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    // Toggle the 'dark' class on <html> — Tailwind v4 reads this
    document.documentElement.classList.toggle('dark', dark)
    // Save the preference so it persists on refresh
    localStorage.setItem('irt-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <ThemeCtx.Provider value={{ dark, toggle: () => setDark(d => !d) }}>
      {children}
    </ThemeCtx.Provider>
  )
}

// Hook — use this anywhere in the app
export const useTheme = () => useContext(ThemeCtx)
