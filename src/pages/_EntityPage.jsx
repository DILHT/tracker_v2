// src/pages/_EntityPage.jsx
// ─────────────────────────────────────────────────────────────
// Shared component used by both DepartmentPage and BranchPage.
// The underscore prefix means "internal — not a route directly".
//
// PROPS:
//   entityType — 'department' | 'branch'
//   entityName — the decoded name from the URL param
//
// The entityType determines which API filter key to use
// when fetching and creating issues.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Download, Search, MapPin, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchIssues, createIssue, updateIssue, deleteIssue, exportExcel } from '@/utils/api'
import { STATUSES, RISK_RATINGS, STATUS_FLOW } from '@/utils/constants'
import IssueTable from '@/components/IssueTable'
import IssueForm from '@/components/IssueForm'

const CLOSED = ['Closed – Verified', 'Management Accepted Risk']

const filterSelectClass = `
  text-sm rounded-lg border border-[var(--border)] bg-[var(--bg-input)]
  text-[var(--text)] px-3 py-2 focus:outline-none focus:border-brand-500
  cursor-pointer transition-all
`

export default function EntityPage({ entityType, entityName }) {
  const qc = useQueryClient()
  const [filters, setFilters] = useState({ search: '', status: '', risk_rating: '' })
  const [modal, setModal] = useState(null)

  // Build the API filter key — 'department' or 'branch'
  const entityFilter = { [entityType]: entityName }

  // Issues with current filters applied
  const { data: issues = [], isLoading } = useQuery({
    queryKey: ['issues', { ...entityFilter, ...filters }],
    queryFn: () => fetchIssues({ ...entityFilter, ...filters }),
  })

  // All issues (unfiltered) — used for pipeline counts
  const { data: allIssues = [] } = useQuery({
    queryKey: ['issues', entityFilter],
    queryFn: () => fetchIssues({ ...entityFilter, limit: 999 }),
  })

  const saveMut = useMutation({
    mutationFn: d => d.id
      ? updateIssue(d.id, d)
      : createIssue({ ...d, ...entityFilter }),
    onSuccess: () => {
      qc.invalidateQueries()
      toast.success('Issue saved!')
      setModal(null)
    },
    onError: () => toast.error('Failed to save'),
  })

  const delMut = useMutation({
    mutationFn: deleteIssue,
    onSuccess: () => { qc.invalidateQueries(); toast.success('Deleted') },
  })

  // Derived stats
  const open     = allIssues.filter(i => !CLOSED.includes(i.status)).length
  const closed   = allIssues.length - open
  const critical = allIssues.filter(i => i.risk_rating === 'critical').length
  const high     = allIssues.filter(i => i.risk_rating === 'high').length
  const pCount   = s => allIssues.filter(i => i.status === s).length

  const Icon = entityType === 'branch' ? MapPin : Building2

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Page header */}
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Icon size={16} className="text-[var(--text-muted)]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {entityType === 'branch' ? 'Branch' : 'Department'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--text)]">{entityName}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {allIssues.length} total · {open} open · {closed} closed
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportExcel(
              entityType === 'department' ? entityName : null,
              entityType === 'branch' ? { branch: entityName } : {}
            )}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            <Download size={14} /> Export
          </button>
          <button
            onClick={() => setModal({})}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors"
          >
            <Plus size={14} /> Log Issue
          </button>
        </div>
      </div>

      {/* Mini stat row */}
      <div className="flex flex-wrap gap-3 mb-5">
        {[
          { label: 'Total',    value: allIssues.length, color: 'text-brand-500' },
          { label: 'Open',     value: open,             color: 'text-red-500'   },
          { label: 'Closed',   value: closed,           color: 'text-green-500' },
          { label: 'Critical', value: critical,         color: 'text-red-600'   },
          { label: 'High',     value: high,             color: 'text-orange-500'},
        ].map(s => (
          <div
            key={s.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 shadow-[var(--shadow)] min-w-[80px]"
          >
            <p className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</p>
            <p className="text-[11px] uppercase tracking-wide text-[var(--text-muted)] font-semibold">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Status pipeline — click any stage to filter by it */}
      <div
        className="grid mb-5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--shadow)] overflow-x-auto"
        style={{ gridTemplateColumns: `repeat(${STATUS_FLOW.length}, 1fr)` }}
      >
        {STATUS_FLOW.map((s, i) => {
          const count  = pCount(s)
          const active = filters.status === s
          return (
            <button
              key={s}
              onClick={() => setFilters(f => ({ ...f, status: f.status === s ? '' : s }))}
              className={[
                'flex flex-col items-center py-3 px-2 transition-all duration-150',
                i < STATUS_FLOW.length - 1 ? 'border-r border-[var(--border)]' : '',
                active
                  ? 'bg-brand-500/10 border-b-2 border-b-brand-500'
                  : count > 0
                    ? 'hover:bg-[var(--bg-hover)]'
                    : 'opacity-40',
              ].join(' ')}
            >
              <span className={`text-xl font-bold font-mono ${active ? 'text-brand-500' : 'text-[var(--text)]'}`}>
                {count}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)] text-center mt-0.5 leading-tight">
                {s}
              </span>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5 mb-4 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
          <input
            placeholder="Search…"
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--bg-input)] text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>
        <select
          value={filters.status}
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className={filterSelectClass}
        >
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={filters.risk_rating}
          onChange={e => setFilters(f => ({ ...f, risk_rating: e.target.value }))}
          className={filterSelectClass}
        >
          <option value="">All Risk Levels</option>
          {RISK_RATINGS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
        {(filters.search || filters.status || filters.risk_rating) && (
          <button
            onClick={() => setFilters({ search: '', status: '', risk_rating: '' })}
            className="text-xs font-semibold text-brand-500 hover:text-brand-600 transition-colors px-2"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--shadow)] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-[var(--text-muted)]">Loading…</div>
        ) : (
          <IssueTable
            issues={issues}
            onEdit={i => setModal(i)}
            onDelete={id => {
              if (window.confirm('Delete?')) delMut.mutate(id)
            }}
          />
        )}
      </div>

      <IssueForm
        open={modal !== null}
        initial={modal ? { ...entityFilter, ...modal } : entityFilter}
        onSave={saveMut.mutate}
        onClose={() => setModal(null)}
        loading={saveMut.isPending}
      />
    </motion.div>
  )
}
