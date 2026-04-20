// src/App.jsx — updated with Supabase auth guard
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Layout from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import IssuesPage from '@/pages/IssuesPage'
import IssueDetail from '@/pages/IssueDetail'
import DepartmentPage from '@/pages/DepartmentPage'
import BranchPage from '@/pages/BranchPage'
import LoginPage from '@/pages/LoginPage'

const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <svg className="animate-spin h-8 w-8 text-brand-500" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.3"/>
          <path d="M12 2 a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </div>
    )
  }

  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"        element={<Dashboard />} />
        <Route path="issues"           element={<IssuesPage />} />
        <Route path="issues/:id"       element={<IssueDetail />} />
        <Route path="department/:name" element={<DepartmentPage />} />
        <Route path="branch/:name"     element={<BranchPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={qc}>
          <BrowserRouter>
            <Toaster position="top-right" toastOptions={{
              style: { background:'var(--bg-card)', color:'var(--text)', border:'1px solid var(--border)', borderRadius:'10px', fontSize:'13px' },
              success: { iconTheme: { primary:'#27AE60', secondary:'#fff' } },
              error:   { iconTheme: { primary:'#E74C3C', secondary:'#fff' } },
            }} />
            <AppRoutes />
          </BrowserRouter>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
