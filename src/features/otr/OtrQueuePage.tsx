import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Search, Siren } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { IncidentStatusBadge, PriorityBadge, SlaBadge } from '@/components/domain/badges'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { TableSkeletonRows } from '@/components/ui/skeleton'
import { controlClass } from '@/components/ui/controlClass'
import { Stat } from '@/components/ui/Stat'
import { PRIORITY_LABEL, type Priority } from '@/domain/common'
import { INCIDENT_STATUS_LABEL, ISSUE_TYPE_LABEL, getDispatchSla, isIncidentActive, type IncidentStatus } from '@/domain/otr'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { PAGE_SIZE, usePagination } from '@/hooks/usePagination'
import { useNow } from '@/hooks/useNow'
import { formatRelative } from '@/lib/format'
import { useIncidents, useProviders } from '@/services/operations'
import { DEFAULT_QUEUE_QUERY, queryIncidents, type QueueQuery, type QueueSort, type QueueStatusFilter } from './queue'

const STATUS_OPTIONS: { value: QueueStatusFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'all', label: 'All' },
  ...(Object.keys(INCIDENT_STATUS_LABEL) as IncidentStatus[]).map((s) => ({ value: s, label: INCIDENT_STATUS_LABEL[s] })),
]

/** Filters live in the URL so a filtered queue can be bookmarked or shared. */
function useQueueQuery(): [QueueQuery, (patch: Partial<QueueQuery>) => void] {
  const [params, setParams] = useSearchParams()
  const query: QueueQuery = {
    status: (params.get('status') as QueueStatusFilter) ?? DEFAULT_QUEUE_QUERY.status,
    priority: (params.get('priority') as Priority | 'all') ?? DEFAULT_QUEUE_QUERY.priority,
    search: params.get('q') ?? '',
    sort: (params.get('sort') as QueueSort) ?? DEFAULT_QUEUE_QUERY.sort,
  }
  const update = (patch: Partial<QueueQuery>) => {
    const next = { ...query, ...patch }
    const p = new URLSearchParams()
    if (next.status !== DEFAULT_QUEUE_QUERY.status) p.set('status', next.status)
    if (next.priority !== 'all') p.set('priority', next.priority)
    if (next.search) p.set('q', next.search)
    if (next.sort !== DEFAULT_QUEUE_QUERY.sort) p.set('sort', next.sort)
    setParams(p, { replace: true })
  }
  return [query, update]
}

export function OtrQueuePage() {
  const incidents = useIncidents()
  const providers = useProviders()
  const now = useNow()
  const [query, setQuery] = useQueueQuery()
  const rows = useMemo(() => queryIncidents(incidents, query, now), [incidents, query, now])
  const page = usePagination(rows, undefined, `${query.status}|${query.priority}|${query.search}|${query.sort}`)
  const pending = useInteractionPending(`${query.status}|${query.priority}|${query.sort}|${page.page}`)

  const active = incidents.filter(isIncidentActive)
  const awaiting = active.filter((i) => i.status === 'reported')
  const breached = awaiting.filter((i) => getDispatchSla(i, now).state === 'breached')
  const transferred = incidents.filter((i) => i.status === 'transferred_to_shop')
  const providerName = (id: string | null) => providers.find((p) => p.id === id)?.name ?? '—'

  return (
    <>
      <PageTitle
        title="Incident queue"
        description="Every roadside call in one place, ordered by what needs action first."
        actions={
          <ButtonLink to="/otr/incidents/new" variant="primary" icon={<Plus className="size-4" aria-hidden />}>
            New incident
          </ButtonLink>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Active incidents" value={active.length} />
        <Stat label="Awaiting dispatch" value={awaiting.length} tone={awaiting.length ? 'warn' : 'default'} />
        <Stat label="SLA breached" value={breached.length} tone={breached.length ? 'danger' : 'good'} hint="Dispatch target by priority" />
        <Stat label="Sent to Shop" value={transferred.length} to="/shop?source=otr" hint="Converted to work orders" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:flex-wrap md:items-center">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" aria-hidden />
            <label htmlFor="queue-search" className="sr-only">
              Search incidents
            </label>
            <input id="queue-search" value={query.search} onChange={(e) => setQuery({ search: e.target.value })} placeholder="Search ref, unit, customer, location…" className={`${controlClass} pl-9`} />
          </div>
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 md:w-[43rem] md:shrink-0">
            <FilterSelect label="Status" value={query.status} onChange={(v) => setQuery({ status: v as QueueStatusFilter })} options={STATUS_OPTIONS} />
            <FilterSelect
              label="Priority"
              value={query.priority}
              onChange={(v) => setQuery({ priority: v as Priority | 'all' })}
              options={[{ value: 'all', label: 'All priorities' }, ...(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))]}
            />
            <FilterSelect
              label="Sort"
              value={query.sort}
              onChange={(v) => setQuery({ sort: v as QueueSort })}
              options={[
                { value: 'urgency', label: 'Most urgent' },
                { value: 'newest', label: 'Newest' },
                { value: 'priority', label: 'Priority' },
              ]}
            />
          </div>
        </div>

        {pending ? (
          <div className="overflow-x-auto" aria-busy="true">
            <table className="w-full text-left text-sm">
              <tbody>
                <TableSkeletonRows rows={PAGE_SIZE} columns={6} />
              </tbody>
            </table>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={<Siren className="size-8" />} title="No incidents match these filters" description="Try clearing the search or switching the status filter to All." />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Roadside incidents</caption>
                <thead className="text-xs uppercase tracking-wide text-ink-faint">
                  <tr className="border-b border-line">
                    <th className="px-4 py-2.5 font-medium">Incident</th>
                    <th className="px-4 py-2.5 font-medium">Issue / location</th>
                    <th className="px-4 py-2.5 font-medium">Priority</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Dispatch SLA</th>
                    <th className="px-4 py-2.5 font-medium">Provider</th>
                  </tr>
                </thead>
                <tbody>
                  {page.items.map((i) => (
                    <tr key={i.id} className="group border-b border-line/70 last:border-0 hover:bg-surface-2">
                      <td className="px-4 py-3">
                        <Link to={`/otr/incidents/${i.id}`} className="font-medium text-ink group-hover:underline">
                          {i.ref} · {i.unitNumber}
                        </Link>
                        <p className="text-xs text-ink-muted">
                          {i.customer} · {formatRelative(i.reportedAt, now)}
                        </p>
                      </td>
                      <td className="max-w-64 px-4 py-3">
                        <p className="truncate">{ISSUE_TYPE_LABEL[i.issueType]}</p>
                        <p className="truncate text-xs text-ink-muted">{i.location}</p>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={i.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <IncidentStatusBadge status={i.status} />
                      </td>
                      <td className="px-4 py-3">
                        <SlaBadge sla={getDispatchSla(i, now)} />
                      </td>
                      <td className="max-w-48 truncate px-4 py-3 text-ink-muted">{providerName(i.providerId)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <ul className="divide-y divide-line md:hidden">
              {page.items.map((i) => (
                <li key={i.id}>
                  <Link to={`/otr/incidents/${i.id}`} className="flex flex-col gap-2 p-4 hover:bg-surface-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">
                        {i.ref} · {i.unitNumber}
                      </span>
                      <PriorityBadge priority={i.priority} />
                    </div>
                    <p className="text-sm text-ink-muted">
                      {ISSUE_TYPE_LABEL[i.issueType]} · {i.location}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <IncidentStatusBadge status={i.status} />
                      <SlaBadge sla={getDispatchSla(i, now)} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="incidents" />
      </Card>
    </>
  )
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange(v: string): void; options: { value: string; label: string }[] }) {
  return <SelectMenu aria-label={label} value={value} onValueChange={onChange} options={options} className="w-full" />
}
