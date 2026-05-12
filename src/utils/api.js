// src/utils/api.js
// ─────────────────────────────────────────────────────────────
// FIXES APPLIED:
//   SEC-05 — Hardcoded fallback URL removed. If VITE_API_URL is
//             not set the app throws a clear error at startup
//             instead of silently targeting production.
// ─────────────────────────────────────────────────────────────

import axios from 'axios'
import { supabase } from '@/utils/supabase'

// SEC-05 FIX: throw early — don't silently fall back to prod URL
const BASE = import.meta.env.VITE_API_URL
if (!BASE) {
  throw new Error(
    'Missing VITE_API_URL in .env.local — ' +
    'set it to your FastAPI backend URL (e.g. http://localhost:8000)'
  )
}

const api = axios.create({ baseURL: BASE })

// Inject Supabase JWT into every request automatically
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// ── Issues ────────────────────────────────────────────────────
export const fetchIssues    = (params = {}) => api.get('/issues', { params }).then(r => r.data)
export const fetchIssue     = (id)          => api.get(`/issues/${id}`).then(r => r.data)
export const createIssue    = (data)        => api.post('/issues', data).then(r => r.data)
export const updateIssue    = (id, data)    => api.put(`/issues/${id}`, data).then(r => r.data)
export const deleteIssue    = (id)          => api.delete(`/issues/${id}`).then(r => r.data)

// ── Dashboard ─────────────────────────────────────────────────
export const fetchDashboardStats  = () => api.get('/dashboard/stats').then(r => r.data)
export const fetchDepartmentStats = () => api.get('/dashboard/department-stats').then(r => r.data)

// ── Seed ──────────────────────────────────────────────────────
export const seedData = () => api.post('/import/seed').then(r => r.data)

// ── Export — uses fetch directly so it can trigger a download ─
export const importIssuesExcel = (file) => {
  console.log('[import] upload starting', {
    name: file?.name,
    size: file?.size,
    type: file?.type,
  })
  const form = new FormData()
  form.append('file', file)
  return api.post('/import/issues-excel', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => {
    console.log('[import] upload success', r.data)
    return r.data
  }).catch((error) => {
    console.error('[import] upload failed', {
      message: error?.message,
      status: error?.response?.status,
      detail: error?.response?.data,
    })
    throw error
  })
}

export const exportExcel = async (department = null, opts = {}) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return

  const params = new URLSearchParams()
  if (department)      params.set('department', department)
  if (opts.branch)     params.set('branch', opts.branch)
  if (opts.overdueOnly) params.set('overdue_only', 'true')

  const response = await fetch(
    `${BASE}/export/excel${params.toString() ? '?' + params : ''}`,
    { headers: { Authorization: `Bearer ${session.access_token}` } }
  )
  const blob = await response.blob()
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `UCSSACCO_Issues_${department || opts.branch || 'All'}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}

export default api
