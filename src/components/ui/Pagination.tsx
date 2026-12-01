import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

interface PaginationProps {
  page: number
  pageCount: number
  total: number
  start: number
  end: number
  onPage: (page: number) => void
  /** Noun used in the accessible name, e.g. "incidents". */
  label?: string
  className?: string
}

/** Previous / next control with a "Showing 1–5 of 12" count. Hidden when there is nothing to list. */
export function Pagination({ page, pageCount, total, start, end, onPage, label = 'records', className }: PaginationProps) {
  if (total === 0) return null
  return (
    <nav aria-label={`${label} pagination`} className={cn('flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5', className)}>
      <p className="text-xs text-ink-faint" aria-live="polite">
        Showing {start}–{end} of {total}
      </p>
      <div className="flex items-center gap-1">
        <Button size="sm" variant="ghost" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <span className="min-w-16 text-center text-xs tabular-nums text-ink-muted">
          {page} / {pageCount}
        </span>
        <Button size="sm" variant="ghost" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
