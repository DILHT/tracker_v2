// src/utils/api.js — updated with Supabase JWT auth
import axios from 'axios'
import { supabase } from '@/utils/supabase'

const BASE = import.meta.env.VITE_API_URL || 'https://randcback.onrender.com'
const api = axios.create({ baseURL: BASE })

// Add JWT token to every request automatically
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

export const fetchIssues    = (params = {}) => api.get('/issues', { params }).then(r => r.data)
export const fetchIssue     = (id)          => api.get(`/issues/${id}`).then(r => r.data)
export const createIssue    = (data)        => api.post('/issues', data).then(r => r.data)
export const updateIssue    = (id, data)    => api.put(`/issues/${id}`, data).then(r => r.data)
export const deleteIssue    = (id)          => api.delete(`/issues/${id}`).then(r => r.data)
export const fetchDashboardStats = ()       => api.get('/dashboard/stats').then(r => r.data)
export const fetchDepartmentStats = ()      => api.get('/dashboard/department-stats').then(r => r.data)
// Only available in development
export const seedData       = import.meta.env.DEV 
  ? () => api.post('/import/seed').then(r => r.data)
  : () => Promise.reject(new Error('Seed data only available in development'))

export const exportExcel = async (department = null, opts = {}) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return
  const params = new URLSearchParams()
  if (department) params.set('department', department)
  if (opts.branch) params.set('branch', opts.branch)
  if (opts.overdueOnly) params.set('overdue_only', 'true')
  const response = await fetch(
    `${BASE}/export/excel${params.toString() ? '?' + params : ''}`,
    { headers: { Authorization: `Bearer ${session.access_token}` } }
  )
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `USCSSACO_Issues_${department || opts.branch || 'All'}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}

export default api
