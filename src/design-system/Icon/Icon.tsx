import './Icon.css'

export type IconName = 'buyer' | 'sparkle' | 'chevron-down' | 'check' | 'close' | 'alert'

const PATHS: Record<IconName, string[]> = {
  buyer: ['M4 10h16M5 10v8m4-8v8m6-8v8m4-8v8M3 18h18M12 3 3.5 7.5h17L12 3Z'],
  sparkle: [
    'M9 3.5 10.7 8 15 9.7l-4.3 1.8L9 16l-1.7-4.5L3 9.7 7.3 8 9 3.5Z',
    'M17 13.5 18 16l2.5 1-2.5 1-1 2.5-1-2.5L13.5 17l2.5-1 1-2.5Z',
  ],
  'chevron-down': ['m6 9 6 6 6-6'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  close: ['M6.5 6.5 17.5 17.5', 'M17.5 6.5 6.5 17.5'],
  alert: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z', 'M12 7.75v5', 'M12 16.15h.01'],
}

/** Icons drawn with a stroke rather than a solid fill. */
const STROKED: ReadonlySet<IconName> = new Set<IconName>([
  'buyer',
  'chevron-down',
  'check',
  'close',
  'alert',
])

type IconProps = {
  name: IconName
  /** Exposes the icon to assistive tech. Without it the icon is decorative. */
  label?: string
  className?: string
}

export function Icon({ name, label, className }: IconProps) {
  const isStroked = STROKED.has(name)
  const paths = PATHS[name].map((d) =>
    isStroked ? (
      <path
        key={d}
        d={d}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <path key={d} d={d} fill="currentColor" />
    ),
  )

  const shared = {
    className: className ? `ds-icon ${className}` : 'ds-icon',
    viewBox: '0 0 24 24',
    fill: 'none',
  }

  if (label) {
    return (
      <svg {...shared} role="img" aria-label={label}>
        {paths}
      </svg>
    )
  }

  return (
    <svg {...shared} aria-hidden="true">
      {paths}
    </svg>
  )
}
