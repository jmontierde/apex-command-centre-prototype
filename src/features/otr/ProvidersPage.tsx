import { Star } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { SimulatedBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Pagination } from '@/components/ui/Pagination'
import { CardSkeleton } from '@/components/ui/skeleton'
import { isIncidentActive } from '@/domain/otr'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { PAGE_SIZE, usePagination } from '@/hooks/usePagination'
import { useIncidents, useProviders } from '@/services/operations'

export function ProvidersPage() {
  const providers = useProviders()
  const incidents = useIncidents()
  const page = usePagination(providers)
  const pending = useInteractionPending(String(page.page))
  return (
    <>
      <PageTitle title="Service provider network" description="Mobile repair and towing partners available for dispatch." actions={<SimulatedBadge label="Mock directory" />} />
      {pending ? (
        <CardSkeleton count={PAGE_SIZE} />
      ) : (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {page.items.map((p) => {
          const active = incidents.filter((i) => i.providerId === p.id && isIncidentActive(i)).length
          return (
            <Card key={p.id} className="p-4">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-ink-muted">{p.region}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                <span>{p.phone}</span>
                <span>~{p.etaMinutes} min avg ETA</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden /> {p.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-3 text-xs text-ink-faint">{active ? `${active} active job${active > 1 ? 's' : ''}` : 'Available'}</p>
            </Card>
          )
        })}
      </div>
      )}
      <Pagination className="mt-4 rounded-xl border border-line bg-surface" page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="providers" />
    </>
  )
}
