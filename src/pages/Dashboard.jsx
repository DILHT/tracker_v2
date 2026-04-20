// src/pages/Dashboard.jsx
// ─────────────────────────────────────────────────────────────
// The main landing page. Shows:
//   • 6 stat cards (Total, Open, In Progress, Closed, Critical, Overdue)
//   • 2 charts (Issues by Status pie, Issues by Risk bar)
//   • Department breakdown table with progress bars
//
// Data comes from two API endpoints:
//   GET /dashboard/stats        → summary numbers
//   GET /dashboard/department-stats → per-dept breakdown
// ─────────────────────────────────────────────────────────────

import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchDashboardStats, fetchDepartmentStats, seedData, exportExcel } from '@/utils/api'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'
import { AlertTriangle, CheckCircle2, Clock, TrendingUp, Zap, RefreshCw, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTheme } from '@/context/ThemeContext'
import StatCard from '@/components/StatCard'

// Colours for the status pie chart slices
const PIE_COLORS = ['#E74C3C', '#8E44AD', '#2980B9', '#F39C12', '#27AE60', '#7F8C8D']

// Colours for the risk bar chart
const RISK_BAR_COLORS = {
  critical: '#C0392B',
  high:     '#E67E22',
  medium:   '#D4AC0D',
  low:      '#27AE60',
}

// Custom tooltip for Recharts — matches the app theme
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-lg px-3 py-2 shadow-lg text-xs">
      {label && <p className="text-[var(--text-muted)] mb-1">{label}</p>}
      {payload.map(p => (
        <p key={p.name} className="font-semibold" style={{ color: p.color || p.fill }}>
          {p.name || p.dataKey}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const qc = useQueryClient()
  const { dark } = useTheme()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: fetchDashboardStats,
  })
  const { data: deptStats } = useQuery({
    queryKey: ['dept-stats'],
    queryFn: fetchDepartmentStats,
  })

  // Seed sample data (dev only — button only shows when DB is empty)
  const seed = useMutation({
    mutationFn: seedData,
    onSuccess: () => { qc.invalidateQueries(); toast.success('Sample data loaded!') },
    onError: () => toast.error('Already seeded or server error'),
  })

  // Shape the data for Recharts
  const statusData = stats
    ? Object.entries(stats.by_status).map(([name, value]) => ({ name, value }))
    : []
  const riskData = stats
    ? Object.entries(stats.by_risk).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }))
    : []
  const maxDept = deptStats?.reduce((m, d) => Math.max(m, d.total), 1) || 1

  // Axis tick colour depends on theme
  const axisTick = { fill: dark ? '#64748b' : '#94A3B8', fontSize: 11 }

  if (isLoading) {
    return <div className="text-[var(--text-muted)] p-10">Loading dashboard…</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Page header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">
            Issue Resolution Tracking Dashboard
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            All 14 Departments · All 28 Branches · Live Data
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Only show in development when DB is empty */}
          {import.meta.env.DEV && stats?.total === 0 && (
            <button
              onClick={() => seed.mutate()}
              disabled={seed.isPending}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
            >
              <RefreshCw size={14} /> Load Sample Data
            </button>
          )}
          <button
            onClick={() => qc.invalidateQueries()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => exportExcel()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* Stat cards grid — 2 columns on mobile, 3 on tablet, 6 on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <StatCard label="Total Issues"  value={stats?.total}       icon={TrendingUp}   color="brand"  />
        <StatCard label="Open"          value={stats?.open}        icon={AlertTriangle} color="red"   />
        <StatCard label="In Progress"   value={stats?.in_progress} icon={Clock}         color="blue"  />
        <StatCard label="Closed"        value={stats?.closed}      icon={CheckCircle2}  color="green" />
        <StatCard label="Critical"      value={stats?.critical}    icon={Zap}           color="red"   />
        <StatCard label="Overdue"       value={stats?.overdue}     icon={AlertTriangle} color="orange" sub="Past target date" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Status pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow)]"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">
            Issues by Status
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%" cy="50%"
                outerRadius={65}
                innerRadius={32}
                paddingAngle={2}
              >
                {statusData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center mt-2">
            {statusData.filter(d => d.value > 0).map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </motion.div>

        {/* Risk bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow)]"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">
            Issues by Risk Rating
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={riskData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={axisTick} />
              <YAxis tick={axisTick} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                {riskData.map(d => (
                  <Cell key={d.name} fill={RISK_BAR_COLORS[d.name] || '#7F8C8D'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Department breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow)]"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-5">
          Department Breakdown
        </p>

        {!deptStats?.length ? (
          <p className="text-sm text-[var(--text-muted)] text-center py-8">
            No data yet — load sample data to get started
          </p>
        ) : (
          <div className="space-y-3">
            {deptStats.map((d, i) => (
              <motion.div
                key={d.department}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
                className="grid items-center gap-3"
                style={{ gridTemplateColumns: '190px 1fr 64px 56px 56px' }}
              >
                <span className="text-xs font-medium text-[var(--text)] truncate" title={d.department}>
                  {d.department}
                </span>

                {/* Progress bar */}
                <div className="h-1.5 rounded-full bg-[var(--bg-hover)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-brand-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(d.total / maxDept) * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.05 * i, ease: 'easeOut' }}
                  />
                </div>

                <span className="text-[11px] text-[var(--text-muted)] text-center">{d.total} total</span>
                <span className="text-[11px] text-red-500 text-center font-medium">{d.open} open</span>
                {d.overdue > 0
                  ? <span className="text-[11px] text-orange-500 font-bold text-center">⚠ {d.overdue}</span>
                  : <span className="text-[11px] text-green-500 text-center">✓</span>
                }
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
