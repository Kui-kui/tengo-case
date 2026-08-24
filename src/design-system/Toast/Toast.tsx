import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import './Toast.css'

export type ToastVariant = 'success' | 'danger'

type ToastProps = {
  children: ReactNode
  variant?: ToastVariant
  onDismiss?: () => void
}

/** A transient notice. Rendered in a stack by `ToastProvider` rather than on its own. */
export function Toast({ children, variant = 'success', onDismiss }: ToastProps) {
  return (
    <div
      className={`ds-toast ds-toast--${variant}`}
      role={variant === 'danger' ? 'alert' : 'status'}
    >
      <Icon name={variant === 'danger' ? 'alert' : 'check'} className="ds-toast__icon" />
      <span className="ds-toast__message">{children}</span>

      {onDismiss && (
        <button type="button" className="ds-toast__dismiss" onClick={onDismiss} aria-label="Fermer">
          <Icon name="close" />
        </button>
      )}
    </div>
  )
}
