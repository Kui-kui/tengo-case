import type { ReactNode } from 'react'
import { useTenderDecisionMutation } from '../../../api/tenders'
import { Button } from '../../../design-system/Button'
import { Icon } from '../../../design-system/Icon'
import { Tag } from '../../../design-system/Tag'
import { useToast } from '../../../design-system/Toast'
import { formatCompactEuros, formatDate, formatDuration, formatStatus } from '../../../lib/format'
import type { DecisionStatus, Tender } from '../../../types/tender'
import './TenderCard.css'

const EMPTY_VALUE = '—'

const DECISION_TOASTS: Record<DecisionStatus, string> = {
  REJECTED: "Appel d'offre rejeté",
  TO_ANALYZE: "Appel d'offre ajouté à analyser",
}

type TenderCardProps = {
  tender: Tender
}

export function TenderCard({ tender }: TenderCardProps) {
  const publishedAt = formatDate(tender.publicationDate)
  const deadline = formatDate(tender.responseDeadline)
  const amount = formatCompactEuros(tender.estimatedValueInEur)
  const duration = formatDuration(tender.durationInMonth)
  const executionLocation = tender.executionLocation?.postalCode ?? tender.buyer?.postalCode ?? null
  const cpvLabels = tender.cpvs.map((cpv) => cpv.title).join(', ')

  return (
    <article className="tender-card">
      <div className="tender-card__header">
        <div className="tender-card__heading">
          <p className="tender-card__buyer">
            <BuyerLogo logoURL={tender.buyer?.logoURL ?? null} />
            <span className="tender-card__buyer-name">{tender.buyerName ?? EMPTY_VALUE}</span>
          </p>

          <h2 className="tender-card__title">{tender.title}</h2>
        </div>

        <DecisionActions tenderId={tender.id} />
      </div>

      <dl className="tender-card__facts">
        <Fact
          label={
            <>
              Dates
              <Tag variant={tender.status === 'OPEN' ? 'success' : 'neutral'}>
                {formatStatus(tender.status)}
              </Tag>
            </>
          }
        >
          <span className="tender-card__dates">
            {publishedAt ?? EMPTY_VALUE}
            {deadline && (
              <>
                <span className="tender-card__arrow">→</span>
                {deadline}
              </>
            )}
          </span>
        </Fact>

        <Fact label="Montant">
          <EnrichedValue value={amount} isEnriched={tender.isEstimatedValueInEurLLMEnriched} />
        </Fact>

        <Fact label="Durée">
          <EnrichedValue value={duration} isEnriched={tender.isDurationInMonthLLMEnriched} />
        </Fact>

        <Fact label="Lieu d'exc.">{executionLocation ?? EMPTY_VALUE}</Fact>

        <Fact label="Lots">
          {tender.lots.length > 0 ? (
            <Tag variant="accent">
              {tender.lots.length}
              <Icon name="chevron-down" className="tender-card__lots-chevron" />
            </Tag>
          ) : (
            EMPTY_VALUE
          )}
        </Fact>
      </dl>

      {cpvLabels && <p className="tender-card__cpv">CPV · {cpvLabels}</p>}
    </article>
  )
}

/** The two decisions the stream offers, recorded one tender at a time. */
function DecisionActions({ tenderId }: { tenderId: number }) {
  const { mutate, isPending } = useTenderDecisionMutation()
  const showToast = useToast()

  const decide = (decisionStatus: DecisionStatus) =>
    mutate(
      { tenderId, decisionStatus },
      {
        onSuccess: () =>
          showToast({ variant: 'success', message: DECISION_TOASTS[decisionStatus] }),
        onError: () =>
          showToast({ variant: 'danger', message: "Échec de l'enregistrement, réessayez." }),
      },
    )

  return (
    <div className="tender-card__actions">
      <Button variant="danger" icon="close" disabled={isPending} onClick={() => decide('REJECTED')}>
        Rejeter
      </Button>
      <Button
        variant="accent"
        icon="check"
        disabled={isPending}
        onClick={() => decide('TO_ANALYZE')}
      >
        À analyser
      </Button>
    </div>
  )
}

/** Falls back to a generic glyph for the buyers that have no logo on file. */
function BuyerLogo({ logoURL }: { logoURL: string | null }) {
  if (!logoURL) return <Icon name="buyer" className="tender-card__buyer-icon" />

  return <img src={logoURL} alt="" className="tender-card__buyer-logo" loading="lazy" />
}

function Fact({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="tender-card__fact">
      <dt className="tender-card__fact-label">{label}</dt>
      <dd className="tender-card__fact-value">{children}</dd>
    </div>
  )
}

function EnrichedValue({ value, isEnriched }: { value: string | null; isEnriched: boolean }) {
  if (!value) return <>{EMPTY_VALUE}</>
  if (!isEnriched) return <>{value}</>

  return (
    <span className="tender-card__enriched">
      {value}
      <Icon name="sparkle" className="tender-card__sparkle" label="Valeur estimée par IA" />
    </span>
  )
}
