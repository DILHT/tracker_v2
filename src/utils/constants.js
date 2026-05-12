// src/utils/constants.js
// ─────────────────────────────────────────────────────────────
// All static data used across the app lives here.
// If you need to add a department, branch, status, or risk level
// — this is the only file you need to edit.
// ─────────────────────────────────────────────────────────────

// ── 14 Departments ───────────────────────────────────────────
export const DEPARTMENTS = [
  'All Departments / Branch Networks',
  'Branch Networks',
  'Branch Networks / Finance',
  'Branch Networks / HR',
  'Corporate',
  'Credit',
  'Credit & Evaluation',
  'Credit & Evaluation / Branch Networks',
  'Credit & Evaluation / Risk & Compliance',
  'Credit & Evaluations',
  'Customer Service',
  'Customer Service / Branch Networks',
  'Digital Channels',
  'Digital & Projects',
  'Digital & Projects / Branch Networks',
  'Digital & Projects / Marketing',
  'E-Channels / ICT',
  'Software Engineering & Development',
  'Finance',
  'HR & Admin',
  'ICT - Core Systems',
  'ICT / Branch Networks',
  'ICT / Digital & Projects',
  'Management / Board',
  'Marketing & Communications',
  'Non-Civil',
  'Non-Civil / Branch Networks',
  'Risk & Compliance',
  'Sales & Marketing',
  'Sales & Marketing / Branch Networks',
  'Satellites / Branch Networks',
  'SME',
  'Human Resources & Administration',
  'Infrastructure',
  'Consolidated Audit log',
]

// ── 28 Branches ──────────────────────────────────────────────
// Add or rename branches here — they appear in the sidebar automatically
export const BRANCHES = [
  'Lilongwe City Branch',
  'Blantyre Main Branch',
  'Mzuzu Branch',
  'Zomba Branch',
  'Kasungu Branch',
  'Mangochi Branch',
  'Dedza Branch',
  'Salima Branch',
  'Nkhata Bay Branch',
  'Karonga Branch',
  'Chitipa Branch',
  'Mchinji Branch',
  'Ntcheu Branch',
  'Balaka Branch',
  'Thyolo Branch',
  'Mulanje Branch',
  'Chiradzulu Branch',
  'Phalombe Branch',
  'Machinga Branch',
  'Nsanje Branch',
  'Chikwawa Branch',
  'Rumphi Branch',
  'Mwanza Branch',
  'Dowa Branch',
  'Nkhotakota Branch',
  'Ntchisi Branch',
  'Likoma Branch',
  'Monkey Bay Branch',
]

// ── Issue statuses — the workflow pipeline ───────────────────
export const STATUSES = [
  'Open',
  'Escalated',
  'In Progress',
  'Pending Verification',
  'Closed – Verified',
  'Management Accepted Risk',
]

// ── Risk rating levels ────────────────────────────────────────
export const RISK_RATINGS = ['critical', 'high', 'medium', 'low', 'informational']

// ── Root cause categories ─────────────────────────────────────
export const ROOT_CAUSES = [
  'Process Gap',
  'Control Failure',
  'Policy Gap',
  'Policy Non-Compliance',
  'Documentation Gap',
  'Security Vulnerability',
  'Governance Gap',
  'Outdated Process',
  'Disaster Recovery Gap',
  'Training Gap',
  'System Issue',
  'Other',
]

// ── Risk colour map ───────────────────────────────────────────
// Used by badges and table cells. Each rating gets:
//   bg: pill background colour (hex)
//   text: pill text colour
//   light: lighter background variant for table cells
export const RISK_COLORS = {
  critical:      { bg: '#C0392B', text: '#fff', light: '#FADBD8' },
  high:          { bg: '#E67E22', text: '#fff', light: '#FDEBD0' },
  medium:        { bg: '#D4AC0D', text: '#fff', light: '#FCF3CF' },
  low:           { bg: '#27AE60', text: '#fff', light: '#D5F5E3' },
  informational: { bg: '#2980B9', text: '#fff', light: '#D6EAF8' },
}

// ── Status colour map ─────────────────────────────────────────
export const STATUS_COLORS = {
  'Open':                     { bg: '#E74C3C', text: '#fff' },
  'Escalated':                { bg: '#8E44AD', text: '#fff' },
  'In Progress':              { bg: '#2980B9', text: '#fff' },
  'Pending Verification':     { bg: '#F39C12', text: '#fff' },
  'Closed – Verified':        { bg: '#27AE60', text: '#fff' },
  'Management Accepted Risk': { bg: '#7F8C8D', text: '#fff' },
}

// ── Status flow order (for the pipeline display) ──────────────
export const STATUS_FLOW = [
  'Open',
  'Escalated',
  'In Progress',
  'Pending Verification',
  'Closed – Verified',
  'Management Accepted Risk',
]

// ── Tailwind colour classes for risk badges ───────────────────
// Used when you want Tailwind classes instead of inline styles
export const RISK_TAILWIND = {
  critical:      'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  high:          'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
  medium:        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  low:           'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  informational: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
}

// ── Tailwind colour classes for status badges ─────────────────
export const STATUS_TAILWIND = {
  'Open':                     'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  'Escalated':                'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  'In Progress':              'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  'Pending Verification':     'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Closed – Verified':        'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  'Management Accepted Risk': 'bg-slate-100 text-slate-600 dark:bg-slate-700/40 dark:text-slate-400',
}
