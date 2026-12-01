import { cn } from 'cn'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="skeleton" className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />
}

function LoadingLabel() {
  return <span className="sr-only">Loading</span>
}

function ListSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <ul className={cn('divide-y divide-line', className)} aria-busy="true" aria-live="polite">
      <LoadingLabel />
      {Array.from({ length: rows }, (_, row) => (
        <li key={row} className="flex items-center gap-3 px-4 py-3" aria-hidden>
          <Skeleton className="size-7 shrink-0 rounded-md" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-3 w-2/5" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function TableSkeletonRows({ rows = 5, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <>
      <tr>
        <td colSpan={columns} className="sr-only">
          Loading
        </td>
      </tr>
      {Array.from({ length: rows }, (_, row) => (
        <tr key={row} aria-hidden>
          {Array.from({ length: columns }, (_, column) => (
            <td key={column} className="px-4 py-3">
              <Skeleton className={cn('h-4', column === 0 ? 'w-36' : 'w-full max-w-32')} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

function CardSkeleton({ count = 5, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid gap-3 sm:grid-cols-2 xl:grid-cols-3', className)} aria-busy="true" aria-live="polite">
      <LoadingLabel />
      {Array.from({ length: count }, (_, card) => (
        <div key={card} className="rounded-xl border border-line bg-card p-4" aria-hidden>
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
          <Skeleton className="mt-4 h-3 w-full" />
        </div>
      ))}
    </div>
  )
}

export { CardSkeleton, ListSkeleton, Skeleton, TableSkeletonRows }
