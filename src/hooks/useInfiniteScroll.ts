import { useEffect, useRef } from 'react'

type UseInfiniteScrollOptions = {
  /** Called when the sentinel scrolls into view and loading is possible. */
  onLoadMore: () => void
  enabled: boolean
}

/**
 * Observes a sentinel element and triggers `onLoadMore` when it enters the viewport.
 * The bottom margin lets the next page start loading just before the user reaches it.
 */
export function useInfiniteScroll<T extends HTMLElement>({
  onLoadMore,
  enabled,
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<T>(null)
  const onLoadMoreRef = useRef(onLoadMore)
  onLoadMoreRef.current = onLoadMore

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !enabled) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMoreRef.current()
      },
      { rootMargin: '400px 0px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [enabled])

  return sentinelRef
}
