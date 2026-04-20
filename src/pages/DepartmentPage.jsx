// src/pages/DepartmentPage.jsx
// ─────────────────────────────────────────────────────────────
// Per-department issue view. Shows:
//   • Mini stats (Total, Open, Closed, Critical, High)
//   • Status pipeline (click a stage to filter by it)
//   • Filters (search, status, risk)
//   • Issue table
//
// Uses a shared EntityPage component so BranchPage.jsx
// can reuse the same layout without duplicating code.
// ─────────────────────────────────────────────────────────────

import { useParams } from 'react-router-dom'
import EntityPage from './_EntityPage'

export default function DepartmentPage() {
  const { name } = useParams()
  return (
    <EntityPage
      entityType="department"
      entityName={decodeURIComponent(name)}
    />
  )
}
