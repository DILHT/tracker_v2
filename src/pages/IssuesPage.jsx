// src/pages/IssuesPage.jsx
// ─────────────────────────────────────────────────────────────
// Shows all issues across all departments and branches.
// Supports filtering by: department, status, risk rating,
// and free text search (matches title, ref, description).
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Download, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchIssues, createIssue, updateIssue, deleteIssue, exportExcel, importIssuesExcel } from '@/utils/api'
import { DEPARTMENTS, STATUSES, RISK_RATINGS } from '@/utils/constants'
import IssueTable from '@/components/IssueTable'
import IssueForm from '@/components/IssueForm'

// Shared filter select style
const filterSelectClass = `
  text-sm rounded-lg border border-[var(--border)] bg-[var(--bg-input)]
  text-[var(--text)] px-3 py-2 focus:outline-none focus:border-brand-500
  focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-all
`

export default function IssuesPage() {
  const qc = useQueryClient()
  const fileInputRef = useRef(null)

  // Filter state — all start empty (meaning "show all")
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    risk_rating: '',
    department: '',
  })

  // null = modal closed, {} = create new, {id:...} = edit existing
  const [modal, setModal] = useState(null)

  // Fetch issues with active filters
  const { data: issues = [], isLoading } = useQuery({
    queryKey: ['issues', filters],
    queryFn: () => fetchIssues(filters),
  })

  // Create or update an issue
  const saveMut = useMutation({
    mutationFn: d => d.id ? updateIssue(d.id, d) : createIssue(d),
    onSuccess: () => {
      qc.invalidateQueries()
      toast.success('Issue saved!')
      setModal(null)
    },
    onError: () => toast.error('Failed to save issue'),
  })

  // Delete an issue
  const delMut = useMutation({
    mutationFn: deleteIssue,
    onSuccess: () => { qc.invalidateQueries(); toast.success('Issue deleted') },
    onError: () => toast.error('Failed to delete'),
  })

  const importMut = useMutation({
    mutationFn: importIssuesExcel,
    onSuccess: (result) => {
      console.log('[import] mutation success', result)
      qc.invalidateQueries()
      const summary = [
        `${result.created} created`,
        `${result.updated} updated`,
        `${result.skipped} skipped`,
      ].join(' · ')
      toast.success(summary)
      if (result.errors?.length) {
        console.table(result.errors)
        toast.error(`Some rows could not be imported (${result.errors.length})`)
      }
      if (fileInputRef.current) fileInputRef.current.value = ''
    },
    onError: (error) => {
      console.error('[import] mutation error', error)
      const message = error?.response?.data?.detail || 'Import failed'
      toast.error(message)
      if (fileInputRef.current) fileInputRef.current.value = ''
    },
  })

  const setF = (k, v) => setFilters(f => ({ ...f, [k]: v }))
  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Page header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">All Issues</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {isLoading ? 'Loading…' : `${issues.length} issue${issues.length !== 1 ? 's' : ''} found`}
          </p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xlsm,.xltx,.xltm"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              console.log('[import] file selected', file)
              if (file) importMut.mutate(file)
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importMut.isPending}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={14} /> {importMut.isPending ? 'Importing…' : 'Import Excel'}
          </button>
          <button
            onClick={() => exportExcel()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            <Download size={14} /> Export Excel
          </button>
          <button
            onClick={() => setModal({})}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors"
          >
            <Plus size={14} /> Log Issue
          </button>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-2.5 mb-5 items-center">
        {/* Search box */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
          <input
            placeholder="Search title, ref, description…"
            value={filters.search}
            onChange={e => setF('search', e.target.value)}
            className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--bg-input)] text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all`}
          />
        </div>

        <select value={filters.department} onChange={e => setF('department', e.target.value)} className={filterSelectClass}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        <select value={filters.status} onChange={e => setF('status', e.target.value)} className={filterSelectClass}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select value={filters.risk_rating} onChange={e => setF('risk_rating', e.target.value)} className={filterSelectClass}>
          <option value="">All Risk Levels</option>
          {RISK_RATINGS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>

        {/* Clear button — only shown when a filter is active */}
        {hasFilters && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            onClick={() => setFilters({ search: '', status: '', risk_rating: '', department: '' })}
            className="text-xs font-semibold text-brand-500 hover:text-brand-600 transition-colors px-2"
          >
            Clear filters
          </motion.button>
        )}
      </div>

      {/* Issues table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--shadow)] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-[var(--text-muted)]">
            Loading…
          </div>
        ) : (
          <IssueTable
            issues={issues}
            onEdit={i => setModal(i)}
            onDelete={id => {
              if (window.confirm('Delete this issue? This cannot be undone.')) delMut.mutate(id)
            }}
          />
        )}
      </div>

      {/* Create / Edit modal */}
      <IssueForm
        open={modal !== null}
        initial={modal || {}}
        onSave={saveMut.mutate}
        onClose={() => setModal(null)}
        loading={saveMut.isPending}
      />
    </motion.div>
  )
}
