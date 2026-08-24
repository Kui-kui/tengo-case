export type TenderCategory = 'SERVICES' | 'WORKS' | 'SUPPLIES'

export type TenderStatus = 'OPEN' | (string & {})

export type Cpv = {
  code: string
  title: string
}

export type TenderLot = {
  id: number
  reference: string | null
  title: string | null
}

export type Tender = {
  id: number
  title: string
  category: TenderCategory
  status: TenderStatus
  publicationDate: string | null
  responseDeadline: string | null
  /** Only carries a `postalCode` in this dataset — the execution department. */
  executionLocation: { postalCode: string | null } | null
  buyer: { postalCode: string | null; logoURL: string | null } | null
  buyerName: string | null
  estimatedValueInEur: number | null
  durationInMonth: number | null
  isEstimatedValueInEurLLMEnriched: boolean
  isDurationInMonthLLMEnriched: boolean
  lots: TenderLot[]
  cpvs: Cpv[]
}

export type TendersSearchBody = {
  skip?: number
  take?: number
}

export type TendersSearchResponse = {
  pagination: { skip: number; take: number }
  results: Tender[]
}

export type DecisionStatus = 'TO_ANALYZE' | 'REJECTED'

export type DecisionStatusBody = {
  tenderId: number
  decisionStatus: DecisionStatus
}
