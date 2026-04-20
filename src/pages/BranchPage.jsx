// src/pages/BranchPage.jsx
// ─────────────────────────────────────────────────────────────
// Per-branch issue view. Identical layout to DepartmentPage
// but filters by branch instead of department.
//
// Route: /branch/:name
// ─────────────────────────────────────────────────────────────

import { useParams } from 'react-router-dom'
import EntityPage from './_EntityPage'

export default function BranchPage() {
  const { name } = useParams()
  return (
    <EntityPage
      entityType="branch"
      entityName={decodeURIComponent(name)}
    />
  )
}
