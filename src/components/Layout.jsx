// src/components/Layout.jsx — updated with auth (signOut + user display)
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, List, Building2, MapPin, ChevronDown, Download, Sun, Moon, AlertTriangle, Menu, X, LogOut } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { fetchDashboardStats, exportExcel } from '@/utils/api'
import { DEPARTMENTS, BRANCHES } from '@/utils/constants'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

function NavItem({ to, icon: Icon, children, badge, onClick, indent }) {
  const base = `flex items-center gap-3 rounded-lg font-medium transition-all duration-150 w-full text-left ${indent ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-sm'}`
  if (onClick) {
    return (
      <button onClick={onClick} className={`${base} text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)]`}>
        {Icon && <Icon size={indent ? 13 : 16} className="shrink-0" />}
        <span className="flex-1 truncate">{children}</span>
        {badge > 0 && <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">{badge}</span>}
      </button>
    )
  }
  return (
    <NavLink to={to} className={({ isActive }) => `${base} ${isActive ? 'bg-brand-500/10 text-brand-500 dark:text-brand-400' : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)]'}`}>
      {Icon && <Icon size={indent ? 13 : 16} className="shrink-0" />}
      <span className="flex-1 truncate">{children}</span>
      {badge > 0 && <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">{badge}</span>}
    </NavLink>
  )
}

function CollapseSection({ label, icon: Icon, items, basePath }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] transition-all w-full text-left">
        <Icon size={16} className="shrink-0" />
        <span className="flex-1 truncate">{label}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}><ChevronDown size={13} /></motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="pl-4 mt-0.5 space-y-0.5">
              {items.map(item => <NavItem key={item} to={`${basePath}/${encodeURIComponent(item)}`} indent>{item}</NavItem>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function SidebarContent({ onClose }) {
  const { dark, toggle } = useTheme()
  const { user, signOut } = useAuth()
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: fetchDashboardStats, refetchInterval: 60_000 })

  const handleSignOut = async () => { await signOut(); toast.success('Signed out') }
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Officer'

  return (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] border-r border-[var(--border)]" style={{ width: 240 }}>
      <div className="px-4 py-5 border-b border-[var(--border)]">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-block bg-brand-500 text-white text-[10px] font-bold tracking-widest px-2 py-0.5 rounded mb-2">USCSSACO</span>
            <p className="text-sm font-bold text-[var(--text)] leading-snug">Issue Resolution<br />Tracker</p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Risk &amp; Compliance</p>
          </div>
          {onClose && <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)]"><X size={16} /></button>}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-subtle)] px-3 pb-1.5">Main</p>
        <NavItem to="/dashboard" icon={LayoutDashboard}>Dashboard</NavItem>
        <NavItem to="/issues" icon={List} badge={stats?.open}>All Issues</NavItem>

        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-subtle)] px-3 pt-4 pb-1.5">Departments</p>
        <CollapseSection label="All Departments" icon={Building2} items={DEPARTMENTS} basePath="/department" />

        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-subtle)] px-3 pt-4 pb-1.5">Branches</p>
        <CollapseSection label="All Branches" icon={MapPin} items={BRANCHES} basePath="/branch" />

        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-subtle)] px-3 pt-4 pb-1.5">Tools</p>
        <NavItem icon={Download} onClick={() => exportExcel()}>Export All (Excel)</NavItem>
      </nav>

      <div className="px-3 py-3 border-t border-[var(--border)] space-y-1">
        <div className="px-3 py-2 rounded-lg bg-[var(--bg-hover)]">
          <p className="text-xs font-semibold text-[var(--text)] truncate">{displayName}</p>
          <p className="text-[11px] text-[var(--text-muted)] truncate">{user?.email}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={toggle} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] transition-colors">
            {dark ? <><Sun size={14} /> Light</> : <><Moon size={14} /> Dark</>}
          </button>
          <button onClick={handleSignOut} className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: fetchDashboardStats, refetchInterval: 60_000 })

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-30" style={{ width: 240 }}>
        <SidebarContent />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.div className="fixed inset-y-0 left-0 z-50 lg:hidden" initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: 'spring', stiffness: 280, damping: 28 }}>
              <SidebarContent onClose={() => setMobileOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col lg:pl-[240px] min-h-screen">
        <header className="sticky top-0 z-20 h-14 bg-[var(--bg-topbar)] border-b border-[var(--border)] flex items-center justify-between px-5 gap-4 shadow-[var(--shadow)]">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)]" onClick={() => setMobileOpen(true)}><Menu size={18} /></button>
            <span className="font-semibold text-[var(--text)] text-sm hidden sm:block">USCSSACO — Internal Audit Issue Tracker</span>
          </div>
          {stats?.overdue > 0 && (
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-full px-3 py-1 text-xs font-semibold">
              <AlertTriangle size={12} />{stats.overdue} Overdue
            </motion.div>
          )}
        </header>
        <main className="flex-1 p-5 lg:p-7"><Outlet /></main>
      </div>
    </div>
  )
}
