import type { TenderStatus } from '../types/tender'

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Ouvert',
  CLOSED: 'Fermé',
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

export function formatStatus(status: TenderStatus): string {
  return STATUS_LABELS[status] ?? status
}

export function formatDate(isoDate: string | null): string | null {
  if (!isoDate) return null
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return null
  return dateFormatter.format(date)
}

/** Compact euro amount, as shown in the stream: `400k€`, `1,3M€`. */
export function formatCompactEuros(value: number | null): string | null {
  // The dataset uses 0 for tenders whose amount could not be extracted.
  if (value === null || value === 0) return null

  if (value >= 1_000_000) {
    const millions = (value / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',')
    return `${millions}M€`
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}k€`
  }
  return `${value}€`
}

export function formatDuration(durationInMonth: number | null): string | null {
  if (durationInMonth === null || durationInMonth === 0) return null
  return `${durationInMonth} mois`
}
