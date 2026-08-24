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

  if (isPending) {
    return <p className="stream__notice">Chargement des appels d'offre…</p>
  }

  if (isError) {
    return (
      <p className="stream__notice stream__notice--error">
        Impossible de charger les appels d'offre. {error.message}
      </p>
    )
  }

  // With every loaded tender decided on, the list empties out while the stream still has more
  // to give — the sentinel below is left to pull the next page in instead of the empty state.
  if (tenders.length === 0 && !hasNextPage) {
    return <p className="stream__notice">Il n'y a aucun appel d'offre à traiter</p>
  }

  return (
    <div className="stream">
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
    </div>
  )
}
