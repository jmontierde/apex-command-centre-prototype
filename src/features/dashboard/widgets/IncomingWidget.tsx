import { Link } from 'react-router-dom'
import { Card, CardHeader } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { TableSkeletonRows } from '@/components/ui/skeleton'
import { WORK_ORDER_SOURCE_LABEL } from '@/domain/shop'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { usePagination } from '@/hooks/usePagination'
import { formatRelative, formatTime } from '@/lib/format'
import { useWorkOrders } from '@/services/operations'
import type { WidgetProps } from './types'

export function IncomingWidget({ now }: WidgetProps) {
  const rows = useWorkOrders()
    .filter((w) => w.status === 'incoming')
    .sort((a, b) => (a.expectedArrival ?? '').localeCompare(b.expectedArrival ?? ''))
  const page = usePagination(rows)
  const pending = useInteractionPending(String(page.page))
  return (
    <Card className="flex h-full min-h-0 flex-1 flex-col">
      <CardHeader title="Incoming units" subtitle="Expected at the shop" action={<Link to="/shop?status=incoming" className="text-xs text-ink-muted hover:text-ink">View all →</Link>} />
      {pending ? (
        <div className="flex-1">
          <table className="w-full text-sm" aria-busy="true">
            <tbody>
              <TableSkeletonRows rows={5} columns={3} />
            </tbody>
          </table>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex-1">
          <EmptyState title="No units expected" />
        </div>
      ) : (
        <div className="flex-1">
          <table className="w-full text-sm">
            <caption className="sr-only">Incoming units</caption>
            <thead className="text-left text-xs uppercase tracking-wide text-ink-faint">
              <tr className="border-b border-line">
                <th className="px-4 py-2 font-medium sm:px-5">Unit</th>
                <th className="px-4 py-2 font-medium">Source</th>
                <th className="px-4 py-2 text-right font-medium sm:px-5">Expected</th>
              </tr>
            </thead>
            <tbody>
            {page.items.map((w) => {
              const late = w.expectedArrival && new Date(w.expectedArrival) < now
              return (
                <tr key={w.id} className="border-b border-line/70 last:border-0 hover:bg-surface-2">
                  <td className="px-4 py-2.5 sm:px-5">
                    <Link to={`/shop/work-orders/${w.id}`} className="font-medium hover:underline">
                      {w.unitNumber}
                    </Link>
                    <p className="text-xs text-ink-faint">{w.ref}</p>
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">{WORK_ORDER_SOURCE_LABEL[w.source]}</td>
                  <td className="px-4 py-2.5 text-right sm:px-5">
                    <p className={late ? 'text-red-300' : ''}>{w.expectedArrival ? formatTime(w.expectedArrival) : '—'}</p>
                    <p className="text-xs text-ink-faint">{w.expectedArrival ? (late ? 'overdue' : formatRelative(w.expectedArrival, now)) : ''}</p>
                  </td>
                </tr>
              )
            })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="incoming units" />
    </Card>
  )
}
