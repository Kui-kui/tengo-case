import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import './Button.css'

export type ButtonVariant = 'neutral' | 'accent' | 'danger'

type ButtonProps = {
  children: ReactNode
  variant?: ButtonVariant
  /** Drawn before the label. */
  icon?: IconName
} & Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'className'>

export function Button({
  children,
  variant = 'neutral',
  icon,
  type = 'button',
  ...buttonProps
}: ButtonProps) {
  return (
    <button {...buttonProps} type={type} className={`ds-button ds-button--${variant}`}>
      {icon && <Icon name={icon} className="ds-button__icon" />}
      {children}
    </button>
  )
}
