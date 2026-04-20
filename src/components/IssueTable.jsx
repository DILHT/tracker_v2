// src/components/IssueTable.jsx
// ─────────────────────────────────────────────────────────────
// Reusable issues table used by IssuesPage, DepartmentPage,
// and BranchPage.
//
// Features:
//   • Rows animate in with a stagger effect (Framer Motion)
//   • Overdue rows get a red left border accent
//   • Clicking a row navigates to /issues/:id
//   • Risk and Status shown as coloured pills
//   • Repeat finding shown with a ↩ icon
//
// PROPS:
//   issues  — array of issue objects from the API
//   onEdit  — called with the issue when Edit is clicked
//   onDelete — called with the issue id when Del is clicked
// ─────────────────────────────────────────────────────────────

import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { isAfter, parseISO } from 'date-fns'
import { RotateCcw, Clock } from 'lucide-react'
import { RISK_COLORS, STATUS_COLORS, RISK_TAILWIND, STATUS_TAILWIND } from '@/utils/constants'

// Issues with this status are considered closed (not overdue)
const CLOSED_STATUSES = ['Closed – Verified', 'Management Accepted Risk']

// Framer Motion variants for staggered row animation
const tableVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035 } },
}
const rowVariants = {
  hidden: { opacity: 0, y: 6 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.2 } },
}

export default function IssueTable({ issues, onEdit, onDelete }) {
  const nav = useNavigate()
  const today = new Date()

  // An issue is overdue if: has a target date, is not closed, and that date has passed
  const isOverdue = issue =>
    issue.target_date &&
    !CLOSED_STATUSES.includes(issue.status) &&
    isAfter(today, parseISO(issue.target_date))

  // Empty state
  if (!issues.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-[var(--text-muted)]">
        <Clock size={36} className="opacity-30" />
        <p className="font-semibold text-[var(--text)]">No issues found</p>
        <p className="text-sm">Adjust filters or log a new issue</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {['Ref #', 'Department', 'Finding', 'Risk', 'Status', 'Officer', 'Target Date', 'Days Open', ''].map(h => (
              <th
                key={h}
                className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-hover)] whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        {/* motion.tbody for stagger animation */}
        <motion.tbody variants={tableVariants} initial="hidden" animate="show">
          {issues.map(issue => {
            const overdue = isOverdue(issue)
            const rc = RISK_COLORS[issue.risk_rating] || RISK_COLORS.informational
            const sc = STATUS_COLORS[issue.status] || { bg: '#555', text: '#fff' }
            const riskClass = RISK_TAILWIND[issue.risk_rating] || 'bg-slate-100 text-slate-600'
            const statusClass = STATUS_TAILWIND[issue.status] || 'bg-slate-100 text-slate-600'

            return (
              <motion.tr
                key={issue.id}
                variants={rowVariants}
                onClick={() => nav(`/issues/${issue.id}`)}
                className={`border-b border-[var(--border)] cursor-pointer transition-colors hover:bg-[var(--bg-hover)] ${
                  overdue ? 'border-l-2 border-l-red-500' : ''
                }`}
              >
                {/* Ref # */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-brand-500">
                      {issue.ref_number}
                    </span>
                    {issue.repeat_finding && (
                      <RotateCcw size={11} className="text-orange-500" title="Repeat finding" />
                    )}
                  </div>
                </td>

                {/* Department — truncated */}
                <td className="px-4 py-3 max-w-[120px]">
                  <span className="text-xs text-[var(--text-muted)] truncate block">{issue.department}</span>
                  {issue.branch && (
                    <span className="text-[10px] text-brand-500 block">{issue.branch}</span>
                  )}
                </td>

                {/* Finding title + audit period */}
                <td className="px-4 py-3 max-w-[220px]">
                  <p className="text-sm font-medium text-[var(--text)] line-clamp-2">{issue.finding_title}</p>
                  {issue.audit_period && (
                    <p className="text-xs text-[var(--text-subtle)] mt-0.5">{issue.audit_period}</p>
                  )}
                </td>

                {/* Risk badge — uses Tailwind classes for dark mode support */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${riskClass}`}>
                    {issue.risk_rating}
                  </span>
                </td>

                {/* Status badge */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusClass}`}>
                    {issue.status}
                  </span>
                </td>

                {/* Officer */}
                <td className="px-4 py-3 text-sm text-[var(--text-muted)] whitespace-nowrap">
                  {issue.responsible_officer || '—'}
                </td>

                {/* Target date — red if overdue */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className={`text-xs font-medium ${overdue ? 'text-red-500' : 'text-[var(--text-muted)]'}`}>
                    {issue.target_date ? issue.target_date.slice(0, 10) : '—'}
                    {overdue && (
                      <span className="block text-[10px] font-bold">OVERDUE</span>
                    )}
                  </div>
                </td>

                {/* Days open */}
                <td className="px-4 py-3 font-mono text-sm text-[var(--text-muted)] whitespace-nowrap">
                  {issue.days_open != null ? `${issue.days_open}d` : '—'}
                </td>

                {/* Action buttons — stopPropagation so row click doesn't fire */}
                <td className="px-4 py-3 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => onEdit(issue)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-hover)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--border)] transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(issue.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/40 transition-colors"
                    >
                      Del
                    </button>
                  </div>
                </td>
              </motion.tr>
            )
          })}
        </motion.tbody>
      </table>
    </div>
  )
}
