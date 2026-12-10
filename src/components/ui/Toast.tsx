import { AnimatePresence, m } from 'motion/react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <div className="pf-toast-region" role="status" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {message && (
          <m.div
            key={message}
            className="pf-toast"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          >
            <span className="pf-toast-dot" aria-hidden="true" />
            <span>{message}</span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
