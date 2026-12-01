import { Link } from 'react-router-dom'
import { PageTitle } from '@/components/layout/AppLayout'
import { WorkOrderStatusBadge } from '@/components/domain/badges'
import { Card, CardHeader } from '@/components/ui/card'
import { Pagination } from '@/components/ui/Pagination'
import { CardSkeleton } from '@/components/ui/skeleton'
import { isWorkOrderOpen } from '@/domain/shop'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { PAGE_SIZE, usePagination } from '@/hooks/usePagination'
import { useTechnicians, useWorkOrders } from '@/services/operations'

export function TechniciansPage() {
  const technicians = useTechnicians()
  const workOrders = useWorkOrders()
  const page = usePagination(technicians)
  const pending = useInteractionPending(String(page.page))
  return (
    <>
      <PageTitle title="Technician workload" description="Open work assigned to each technician." />
      {pending ? (
        <CardSkeleton count={PAGE_SIZE} className="md:grid-cols-2" />
      ) : (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {page.items.map((t) => {
          const jobs = workOrders.filter((w) => w.technicianId === t.id && isWorkOrderOpen(w))
          const hours = jobs.reduce((h, j) => h + j.estimateHours, 0)
          return (
            <Card key={t.id}>
              <CardHeader title={t.name} subtitle={`${t.specialty} · ${t.shift} shift`} action={<span className="text-sm tabular-nums text-ink-muted">{hours} h</span>} />
              <ul className="divide-y divide-line">
                {jobs.length === 0 && <li className="px-5 py-4 text-sm text-ink-muted">Available for assignment</li>}
                {jobs.map((j) => (
                  <li key={j.id}>
                    <Link to={`/shop/work-orders/${j.id}`} className="flex items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-surface-2">
                      <span>
                        {j.ref} · {j.unitNumber}
                      </span>
                      <WorkOrderStatusBadge status={j.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
      )}
      <Pagination className="mt-4 rounded-xl border border-line bg-surface" page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="technicians" />
    </>
  )
}
