// src/pages/IssueDetail.jsx
// ─────────────────────────────────────────────────────────────
// Full detail view for a single issue.
// Shows all fields in a two-column layout.
// Has a status pipeline at the top — click any status to update.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchIssue, updateIssue, deleteIssue } from '@/utils/api'
import { STATUSES, STATUS_TAILWIND, RISK_TAILWIND } from '@/utils/constants'
import IssueForm from '@/components/IssueForm'

const CLOSED = ['Closed – Verified', 'Management Accepted Risk']

// Simple field display component
function Field({ label, value, mono }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
        {label}
      </p>
      <p className={`text-sm text-[var(--text)] ${mono ? 'font-mono' : ''} ${!value ? 'text-[var(--text-subtle)] italic' : ''}`}>
        {value || 'Not specified'}
      </p>
    </div>
  )
}

export default function IssueDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)

  const { data: issue, isLoading } = useQuery({
    queryKey: ['issue', id],
    queryFn: () => fetchIssue(id),
  })

  const updateMut = useMutation({
    mutationFn: data => updateIssue(id, data),
    onSuccess: () => {
      qc.invalidateQueries()
      toast.success('Saved!')
      setEditing(false)
    },
    onError: () => toast.error('Failed to save'),
  })

  const delMut = useMutation({
    mutationFn: () => deleteIssue(id),
    onSuccess: () => {
      toast.success('Issue deleted')
      nav('/issues')
    },
  })

  // Update status — auto-sets close date when closed
  const setStatus = s => {
    const extra = CLOSED.includes(s) && !issue.actual_close_date
      ? { actual_close_date: new Date().toISOString().slice(0, 10) }
      : {}
    updateMut.mutate({ status: s, ...extra })
  }

  if (isLoading) {
    return <div className="text-[var(--text-muted)] p-10">Loading…</div>
  }
  if (!issue) {
    return <div className="text-[var(--text-muted)] p-10">Issue not found.</div>
  }

  const riskClass   = RISK_TAILWIND[issue.risk_rating]   || 'bg-slate-100 text-slate-600'
  const statusClass = STATUS_TAILWIND[issue.status]       || 'bg-slate-100 text-slate-600'
  const activeStatusClass = STATUS_TAILWIND[issue.status] || ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Page header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-start gap-3">
          {/* Back button */}
          <button
            onClick={() => nav(-1)}
            className="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)] transition-colors mt-0.5 shrink-0"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-sm font-bold text-brand-500">{issue.ref_number}</span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${riskClass}`}>
                {issue.risk_rating}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusClass}`}>
                {issue.status}
              </span>
              {issue.repeat_finding && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-900/30 px-2 py-0.5 rounded-full border border-orange-200 dark:border-orange-800">
                  <RotateCcw size={10} /> REPEAT
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-[var(--text)] leading-snug">{issue.finding_title}</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              {issue.department}
              {issue.branch && ` · ${issue.branch}`}
              {issue.audit_period && ` · ${issue.audit_period}`}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            <Edit2 size={14} /> Edit
          </button>
          <button
            onClick={() => { if (window.confirm('Delete this issue?')) delMut.mutate() }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/40 transition-colors"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Status update buttons */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 mb-5 shadow-[var(--shadow)]">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          Update Status
        </p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(s => {
            const isActive = issue.status === s
            const sc = STATUS_TAILWIND[s] || ''
            return (
              <motion.button
                key={s}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => !isActive && setStatus(s)}
                disabled={updateMut.isPending}
                className={[
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border',
                  isActive
                    ? `${sc} border-transparent ring-2 ring-current ring-offset-2 ring-offset-[var(--bg-card)]`
                    : 'bg-[var(--bg-hover)] text-[var(--text-muted)] border-[var(--border)] hover:border-[var(--text-subtle)]',
                  updateMut.isPending ? 'opacity-50 cursor-not-allowed' : '',
                ].join(' ')}
              >
                {isActive && '✓ '}{s}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Detail cards — two columns on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Left — finding details */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow)] space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)] pb-2">
            Finding Details
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Responsible Officer" value={issue.responsible_officer} />
            <Field label="Root Cause"          value={issue.root_cause} />
            <Field label="Date Raised"         value={issue.date_raised?.slice(0, 10)} mono />
            <Field label="Target Date"         value={issue.target_date?.slice(0, 10)} mono />
            <Field label="Actual Close Date"   value={issue.actual_close_date?.slice(0, 10)} mono />
            <Field label="Days Open"           value={issue.days_open != null ? `${issue.days_open} days` : null} mono />
          </div>
          <div className="pt-1 border-t border-[var(--border)]">
            <Field label="Description" value={issue.description} />
          </div>
        </div>

        {/* Right — risk and action */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow)] space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)] pb-2">
            Risk &amp; Action
          </p>
          <Field label="Risk Detail"        value={issue.risk_detail} />
          <Field label="Recommended Action" value={issue.recommended_action} />
          <div className="grid grid-cols-2 gap-4 pt-1 border-t border-[var(--border)]">
            <Field label="Evidence / Reference"  value={issue.evidence} />
            <Field label="R&C Officer Comments"  value={issue.officer_comments} />
          </div>
        </div>
      </div>

      {/* Timestamps */}
      <p className="text-[11px] text-[var(--text-subtle)] text-right">
        Created: {issue.created_at?.slice(0, 16)} · Last updated: {issue.updated_at?.slice(0, 16)}
      </p>

      {/* Edit modal */}
      <IssueForm
        open={editing}
        initial={issue}
        onSave={updateMut.mutate}
        onClose={() => setEditing(false)}
        loading={updateMut.isPending}
      />
    </motion.div>
  )
}
