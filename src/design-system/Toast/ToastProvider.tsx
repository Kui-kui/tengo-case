import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react'
import { Toast, type ToastVariant } from './Toast'
import './Toast.css'

const TOAST_DURATION_MS = 4000

type ToastOptions = {
  message: string
  variant?: ToastVariant
}

type ToastEntry = ToastOptions & { id: number }

const ToastContext = createContext<((toast: ToastOptions) => void) | null>(null)

/** Holds the toast stack pinned to the bottom-right corner of the screen. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (toast: ToastOptions) => {
      const id = nextId.current++
      setToasts((current) => [...current, { ...toast, id }])
      setTimeout(() => dismiss(id), TOAST_DURATION_MS)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={showToast}>
      {children}

      <div className="ds-toast-stack">
        {toasts.map((toast) => (
          <Toast key={toast.id} variant={toast.variant} onDismiss={() => dismiss(toast.id)}>
            {toast.message}
          </Toast>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) throw new Error('useToast must be used within a ToastProvider')

  return showToast
}
