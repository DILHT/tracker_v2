// src/components/StatCard.jsx
// ─────────────────────────────────────────────────────────────
// Animated summary card used on the Dashboard.
// Shows a big number, a label, an optional icon, and
// an optional sub-label.
//
// PROPS:
//   label  — string shown below the number
//   value  — the number to display
//   icon   — lucide-react icon component (optional)
//   color  — 'brand' | 'red' | 'orange' | 'green' | 'blue' | 'purple'
//   sub    — small text below the label (optional)
//
// USAGE:
//   <StatCard label="Open" value={stats.open} icon={AlertTriangle} color="red" />
// ─────────────────────────────────────────────────────────────

import { motion } from 'framer-motion'

// Maps color prop to Tailwind classes
const COLOR_MAP = {
  brand:  { num: 'text-brand-500', icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-brand-500' },
  red:    { num: 'text-red-500',   icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-red-500' },
  orange: { num: 'text-orange-500',icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-orange-500' },
  green:  { num: 'text-green-500', icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-green-500' },
  blue:   { num: 'text-blue-500',  icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-blue-500' },
  purple: { num: 'text-purple-500',icon: 'text-gray-600 dark:text-gray-500', border: 'border-t-purple-500' },
}

export default function StatCard({ label, value, icon: Icon, color = 'brand', sub }) {
  const c = COLOR_MAP[color] || COLOR_MAP.brand

  return (
    <motion.div
      // Slide up and fade in on mount
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      // Lift slightly on hover
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className={`rounded-xl border border-[var(--border)] ${c.border} border-t-4 bg-[var(--bg-card)] p-5 relative overflow-hidden shadow-[var(--shadow)] hover:shadow-[var(--shadow-md)] transition-shadow`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {/* The big number — re-animates when value changes */}
          <motion.p
            key={value}  // key change triggers re-animation
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className={`text-3xl font-bold font-mono ${c.num} leading-none`}
          >
            {value ?? '—'}
          </motion.p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1.5">
            {label}
          </p>
          {sub && (
            <p className="text-xs text-[var(--text-subtle)] mt-0.5">{sub}</p>
          )}
        </div>
        {/* Background icon — decorative, very faint */}
        {Icon && <Icon size={32} className={c.icon} />}
      </div>
    </motion.div>
  )
}
