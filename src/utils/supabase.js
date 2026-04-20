// src/utils/supabase.js
// ─────────────────────────────────────────────────────────────
// Creates the single Supabase client instance used across
// the entire frontend app.
//
// Import this wherever you need Supabase:
//   import { supabase } from '@/utils/supabase'
//
// It is a singleton — only one client is created no matter
// how many files import it.
// ─────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // Store session in localStorage so the user stays logged in on refresh
    persistSession: true,
    // Automatically refresh the JWT token before it expires
    autoRefreshToken: true,
  },
})
