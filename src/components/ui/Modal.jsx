// src/components/ui/Modal.jsx
// ─────────────────────────────────────────────────────────────
// Accessible modal built on Radix UI Dialog.
// Radix handles: focus trapping, ESC to close, ARIA roles,
//               scroll lock, and portal rendering.
// Framer Motion handles the open/close animation.
//
// USAGE:
//   <Modal open={isOpen} onClose={() => setOpen(false)} title="Edit Issue">
//     <div>Your content here</div>
//   </Modal>
//
// SIZE OPTIONS: 'sm' | 'md' | 'lg' (default) | 'xl'
// ─────────────────────────────────────────────────────────────

import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, children, size = 'lg' }) {
  // Map size prop to a max-width Tailwind class
  const maxWidths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <Dialog.Root open={open} onOpenChange={v => !v && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            {/* Backdrop overlay — fades in/out */}
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            </Dialog.Overlay>

            {/* Modal panel — slides up with spring */}
            <Dialog.Content asChild>
              <motion.div
                className={[
                  'fixed z-50 left-1/2 top-1/2',           // centered
                  'w-[calc(100vw-2rem)]',                   // full width minus margin
                  maxWidths[size],                          // max width
                  'bg-[var(--bg-card)]',                    // themed background
                  'border border-[var(--border)]',          // themed border
                  'rounded-2xl shadow-2xl',
                  'flex flex-col max-h-[90vh] overflow-hidden',
                ].join(' ')}
                style={{ translateX: '-50%', translateY: '-50%' }}
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 14 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Modal header — sticky at top */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0 sticky top-0 bg-[var(--bg-card)] z-10">
                  <Dialog.Title className="text-base font-semibold text-[var(--text)]">
                    {title}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      className="p-1.5 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-muted)] transition-colors"
                      aria-label="Close"
                    >
                      <X size={16} />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                  {children}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
