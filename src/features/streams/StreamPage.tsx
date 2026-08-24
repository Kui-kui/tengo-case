import type { ReactNode } from 'react'
import { useTendersInfiniteQuery } from '../../api/tenders'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
import { TenderCard } from './components/TenderCard'
import './StreamPage.css'

export function StreamPage() {
  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useTendersInfiniteQuery()

  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    onLoadMore: fetchNextPage,
    enabled: hasNextPage && !isFetchingNextPage,
  })

  const tenders = data?.pages.flatMap((page) => page.results) ?? []
  // Every page carries the same running total; the last one is the freshest from the API.
  const pendingCount = data ? (data.pages[data.pages.length - 1]?.total ?? null) : null

  if (isPending) {
    return (
      <StreamLayout count={pendingCount}>
        <p className="stream__notice">Chargement des appels d'offre…</p>
      </StreamLayout>
    )
  }

  if (isError) {
    return (
      <StreamLayout count={pendingCount}>
        <p className="stream__notice stream__notice--error">
          Impossible de charger les appels d'offre. {error.message}
        </p>
      </StreamLayout>
    )
  }

  // With every loaded tender decided on, the list empties out while the stream still has more
  // to give — the sentinel below is left to pull the next page in instead of the empty state.
  if (tenders.length === 0 && !hasNextPage) {
    return (
      <StreamLayout count={pendingCount}>
        <p className="stream__notice">Il n'y a aucun appel d'offre à traiter</p>
      </StreamLayout>
    )
  }

  return (
    <StreamLayout count={pendingCount}>
      <ul className="stream__list">
        {tenders.map((tender) => (
          <li key={tender.id}>
            <TenderCard tender={tender} />
          </li>
        ))}
      </ul>

      <div ref={sentinelRef} className="stream__sentinel">
        {isFetchingNextPage && <span className="stream__loading">Chargement…</span>}
      </div>
    </StreamLayout>
  )
}

/** The stream's heading, which carries how many tenders are still awaiting a decision. */
function StreamLayout({ count, children }: { count: number | null; children: ReactNode }) {
  return (
    <div className="stream">
      <h1 className="stream__title">
        À traiter
        {count !== null && <span className="stream__count">({count})</span>}
      </h1>

      {children}
    </div>
  )
}
