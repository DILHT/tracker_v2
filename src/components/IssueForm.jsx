// src/components/IssueForm.jsx
// ─────────────────────────────────────────────────────────────
// The create / edit form for issues. Uses the Modal component
// from Radix UI so it is accessible and animated.
//
// PROPS:
//   open    — boolean, controls whether the modal is visible
//   initial — object with existing issue data (for editing)
//             pass {} or omit for a new issue
//   onSave  — called with the form data when submitted
//   onClose — called when the modal should close
//   loading — boolean, shows "Saving…" on the submit button
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { DEPARTMENTS, BRANCHES, STATUSES, RISK_RATINGS, ROOT_CAUSES } from '@/utils/constants'

// Default empty form state
const EMPTY = {
  ref_number: '',
  department: '',
  branch: '',
  audit_period: '',
  finding_title: '',
  description: '',
  risk_rating: 'medium',
  root_cause: '',
  risk_detail: '',
  recommended_action: '',
  responsible_officer: '',
  date_raised: '',
  target_date: '',
  actual_close_date: '',
  status: 'Open',
  evidence: '',
  officer_comments: '',
  repeat_finding: false,
}

// ── Reusable field components ─────────────────────────────────

function Label({ children }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1.5">
      {children}
    </label>
  )
}

function Input({ label, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <input
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
        {...props}
      />
    </div>
  )
}

function Select({ label, children, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <select
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer"
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

function Textarea({ label, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <textarea
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all resize-y min-h-[72px]"
        {...props}
      />
    </div>
  )
}

// ── Main form component ───────────────────────────────────────

export default function IssueForm({ open, initial = {}, onSave, onClose, loading }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial })

  // Generic field updater
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = e => set(
    e.target.name,
    e.target.type === 'checkbox' ? e.target.checked : e.target.value
  )

  const submit = e => {
    e.preventDefault()
    onSave(form)
  }

  const isEdit = !!initial?.id

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Issue' : 'Log New Issue'}
      size="xl"
    >
      <form onSubmit={submit}>
        <div className="p-6 space-y-5">

          {/* Row 1 — Ref # and Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Reference No. (optional)"
              name="ref_number"
              value={form.ref_number}
              onChange={handle}
              placeholder="Leave blank to auto-generate"
            />
            <Select
              label="Department *"
              name="department"
              value={form.department}
              onChange={handle}
              required
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </Select>
          </div>

          {/* Row 2 — Branch and Audit Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Branch (if branch issue)"
              name="branch"
              value={form.branch}
              onChange={handle}
            >
              <option value="">Not a branch issue</option>
              {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
            </Select>
            <Input
              label="Audit Period / Source"
              name="audit_period"
              value={form.audit_period}
              onChange={handle}
              placeholder="e.g. Jan-26/R&C Supervision"
            />
          </div>

          {/* Row 3 — Responsible Officer */}
          <Input
            label="Responsible Officer"
            name="responsible_officer"
            value={form.responsible_officer}
            onChange={handle}
          />

          {/* Finding title */}
          <Input
            label="Finding Title *"
            name="finding_title"
            value={form.finding_title}
            onChange={handle}
            required
          />

          {/* Description */}
          <Textarea
            label="Detailed Description"
            name="description"
            value={form.description}
            onChange={handle}
            rows={3}
          />

          {/* Row 4 — Risk rating / Root cause / Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label="Risk Rating *" name="risk_rating" value={form.risk_rating} onChange={handle}>
              {RISK_RATINGS.map(r => (
                <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
              ))}
            </Select>
            <Select label="Category / Root Cause" name="root_cause" value={form.root_cause} onChange={handle}>
              <option value="">Select</option>
              {ROOT_CAUSES.map(r => <option key={r} value={r}>{r}</option>)}
            </Select>
            <Select label="Status" name="status" value={form.status} onChange={handle}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>

          {/* Risk detail */}
          <Textarea
            label="Risk Detail"
            name="risk_detail"
            value={form.risk_detail}
            onChange={handle}
            rows={2}
          />

          {/* Recommended action */}
          <Textarea
            label="Recommended Action"
            name="recommended_action"
            value={form.recommended_action}
            onChange={handle}
            rows={2}
          />

          {/* Row 5 — Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input type="date" label="Date Raised"       name="date_raised"        value={form.date_raised}        onChange={handle} />
            <Input type="date" label="Target Close Date" name="target_date"        value={form.target_date}        onChange={handle} />
            <Input type="date" label="Actual Close Date" name="actual_close_date"  value={form.actual_close_date}  onChange={handle} />
          </div>

          {/* Evidence and comments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Evidence / Reference"  name="evidence"          value={form.evidence}          onChange={handle} />
            <Input label="R&C Officer Comments"  name="officer_comments"  value={form.officer_comments}  onChange={handle} />
          </div>

          {/* Repeat finding checkbox */}
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              name="repeat_finding"
              checked={form.repeat_finding}
              onChange={handle}
              className="w-4 h-4 rounded accent-brand-500 cursor-pointer"
            />
            <span className="text-sm text-[var(--text)]">
              Mark as Repeat Finding
            </span>
          </label>
        </div>

        {/* Form footer with action buttons */}
        <div className="px-6 py-4 border-t border-[var(--border)] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Log Issue'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
