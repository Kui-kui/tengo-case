import type { ReactNode } from 'react'
import './Tag.css'

export type TagVariant = 'neutral' | 'success' | 'accent'

type TagProps = {
  children: ReactNode
  variant?: TagVariant
}

/** Small rounded label used for statuses and counts. */
export function Tag({ children, variant = 'neutral' }: TagProps) {
  return <span className={`ds-tag ds-tag--${variant}`}>{children}</span>
}
