import { useInfiniteQuery } from '@tanstack/react-query'
import type { TendersSearchBody, TendersSearchResponse } from '../types/tender'
import { postJson } from './client'

export const TENDERS_PAGE_SIZE = 10

export function searchTenders(body: TendersSearchBody): Promise<TendersSearchResponse> {
  return postJson<TendersSearchResponse>('/tenders/search', body)
}

export const tendersQueryKeys = {
  all: ['tenders'] as const,
  search: (take: number) => [...tendersQueryKeys.all, 'search', { take }] as const,
}

/** Pages through `/tenders/search`, one page per `TENDERS_PAGE_SIZE` tenders. */
export function useTendersInfiniteQuery() {
  return useInfiniteQuery({
    queryKey: tendersQueryKeys.search(TENDERS_PAGE_SIZE),
    queryFn: ({ pageParam }) => searchTenders({ skip: pageParam, take: TENDERS_PAGE_SIZE }),
    initialPageParam: 0,
    // The backend drops tenders that already carry an interaction *before* paginating, so
    // `skip` shifts under us as soon as a decision is recorded. Deriving the next `skip`
    // from how many tenders we already hold keeps the cursor aligned with that filtering.
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.results.length < TENDERS_PAGE_SIZE) return undefined
      return allPages.reduce((total, page) => total + page.results.length, 0)
    },
  })
}
