import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  DecisionStatusBody,
  Tender,
  TendersSearchBody,
  TendersSearchResponse,
} from '../types/tender'
import { postJson } from './client'

export const TENDERS_PAGE_SIZE = 10

export function searchTenders(body: TendersSearchBody): Promise<TendersSearchResponse> {
  return postJson<TendersSearchResponse>('/tenders/search', body)
}

export const tendersQueryKeys = {
  all: ['tenders'] as const,
  search: (take: number) => [...tendersQueryKeys.all, 'search', { take }] as const,
}

export type TendersPage = {
  results: Tender[]
  /**
   * Whether the API had more tenders to give when the page was fetched. Recorded here rather
   * than derived from `results`, which shrinks as decided tenders are dropped from the cache.
   */
  hasMore: boolean
}

/** Pages through `/tenders/search`, one page per `TENDERS_PAGE_SIZE` tenders. */
export function useTendersInfiniteQuery() {
  return useInfiniteQuery({
    queryKey: tendersQueryKeys.search(TENDERS_PAGE_SIZE),
    queryFn: async ({ pageParam }): Promise<TendersPage> => {
      const { results } = await searchTenders({ skip: pageParam, take: TENDERS_PAGE_SIZE })
      return { results, hasMore: results.length === TENDERS_PAGE_SIZE }
    },
    initialPageParam: 0,
    // The backend drops tenders that already carry an interaction *before* paginating, so
    // `skip` shifts under us as soon as a decision is recorded. Deriving the next `skip`
    // from how many tenders we still hold keeps the cursor aligned with that filtering.
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined
      return allPages.reduce((total, page) => total + page.results.length, 0)
    },
  })
}

export function recordDecisionStatus(body: DecisionStatusBody): Promise<unknown> {
  return postJson<unknown>('/interactions/decisionStatus', body)
}

/** Records a decision and takes the tender out of the stream it was decided from. */
export function useTenderDecisionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: recordDecisionStatus,
    onSuccess: (_data, { tenderId }) => {
      queryClient.setQueryData<InfiniteData<TendersPage, number>>(
        tendersQueryKeys.search(TENDERS_PAGE_SIZE),
        (current) => {
          if (!current) return current

          return {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              results: page.results.filter((tender) => tender.id !== tenderId),
            })),
          }
        },
      )
    },
  })
}
