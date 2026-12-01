import { useState } from 'react'

/** Rows per page for queues, tables, and other record lists. */
export const PAGE_SIZE = 5

export interface PageSlice<T> {
  page: number
  pageCount: number
  total: number
  /** 1-based index of the first visible row, or 0 when the list is empty. */
  start: number
  /** 1-based index of the last visible row, or 0 when the list is empty. */
  end: number
  items: T[]
}

/** Slice a list into a 1-based page. Out-of-range pages clamp to the last page. */
export function paginate<T>(items: readonly T[], page: number, pageSize: number): PageSlice<T> {
  const total = items.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize) || 1)
  const current = Math.min(Math.max(1, page), pageCount)
  const startIndex = (current - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, total)
  return {
    page: current,
    pageCount,
    total,
    start: total === 0 ? 0 : startIndex + 1,
    end: endIndex,
    items: items.slice(startIndex, endIndex),
  }
}

/**
 * Paginate a list. `resetKey` returns to page 1 when filters change
 * (status, search, and so on) without waiting for an effect.
 */
export function usePagination<T>(items: readonly T[], pageSize = PAGE_SIZE, resetKey = '') {
  const [page, setPage] = useState(1)
  const [seenKey, setSeenKey] = useState(resetKey)
  let nextPage = page
  if (seenKey !== resetKey) {
    setSeenKey(resetKey)
    nextPage = 1
    setPage(1)
  }
  const slice = paginate(items, nextPage, pageSize)
  if (slice.page !== nextPage) setPage(slice.page)
  return { ...slice, setPage }
}
