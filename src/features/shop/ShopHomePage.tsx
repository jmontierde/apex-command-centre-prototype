import { Link, useSearchParams } from 'react-router-dom'
import { ClipboardList, Truck } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { PriorityBadge, WorkOrderStatusBadge } from '@/components/domain/badges'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { ListSkeleton } from '@/components/ui/skeleton'
import { Stat } from '@/components/ui/Stat'
import { PRIORITY_ORDER } from '@/domain/common'
import { WORK_ORDER_SOURCE_LABEL, WORK_ORDER_STATUS_LABEL, WORK_ORDER_STATUS_ORDER, isWorkOrderOpen, type WorkOrderStatus } from '@/domain/shop'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { usePagination } from '@/hooks/usePagination'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatRelative, formatTime } from '@/lib/format'
import { useIncidents, useTechnicians, useWorkOrders } from '@/services/operations'

type Tab = 'open' | 'all' | WorkOrderStatus
const TABS: { id: Tab; label: string }[] = [
  { id: 'open', label: 'Open' },
  ...WORK_ORDER_STATUS_ORDER.map((s) => ({ id: s as Tab, label: WORK_ORDER_STATUS_LABEL[s] })),
  { id: 'all', label: 'All' },
]

export function ShopHomePage() {
  const workOrders = useWorkOrders()
  const technicians = useTechnicians()
  const incidents = useIncidents()
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('status') as Tab) ?? 'open'
  const onlyOtr = params.get('source') === 'otr'

  const rows = workOrders
    .filter((w) => (tab === 'open' ? isWorkOrderOpen(w) : tab === 'all' ? true : w.status === tab))
    .filter((w) => (onlyOtr ? w.source === 'otr' : true))
    .sort((a, b) => WORK_ORDER_STATUS_ORDER.indexOf(a.status) - WORK_ORDER_STATUS_ORDER.indexOf(b.status) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
  const workPage = usePagination(rows, undefined, `${tab}|${onlyOtr}`)
  const workPending = useInteractionPending(`${tab}|${onlyOtr}|${workPage.page}`)

  const count = (s: WorkOrderStatus) => workOrders.filter((w) => w.status === s).length
  const incoming = workOrders.filter((w) => w.status === 'incoming').sort((a, b) => (a.expectedArrival ?? '').localeCompare(b.expectedArrival ?? ''))
  const incomingPage = usePagination(incoming)
  const incomingPending = useInteractionPending(`incoming|${incomingPage.page}`)
  const techName = (id: string | null) => technicians.find((t) => t.id === id)?.name ?? 'Unassigned'
  const incidentRef = (id: string | null) => incidents.find((i) => i.id === id)?.ref

  const setTab = (t: Tab) => {
    const p = new URLSearchParams(params)
    if (t === 'open') p.delete('status')
    else p.set('status', t)
    setParams(p, { replace: true })
  }

  return (
    <>
      <PageTitle title="Work orders" description="Shop floor workload from intake through invoicing." />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Open work orders" value={workOrders.filter(isWorkOrderOpen).length} />
        <Stat label="Incoming units" value={count('incoming')} hint="Tow-ins & bookings" />
        <Stat label="Waiting on parts" value={count('waiting_parts')} tone={count('waiting_parts') ? 'warn' : 'default'} />
        <Stat label="Ready to invoice" value={count('ready_to_invoice')} tone={count('ready_to_invoice') ? 'good' : 'default'} to="/shop?status=ready_to_invoice" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex gap-1 overflow-x-auto border-b border-line px-3 pt-2" role="tablist" aria-label="Filter work orders by status">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn('whitespace-nowrap border-b-2 px-3 py-2 text-sm', tab === t.id ? 'border-app-shop text-ink' : 'border-transparent text-ink-muted hover:text-ink')}
              >
                {t.label}
              </button>
            ))}
          </div>
          {onlyOtr && (
            <div className="flex items-center justify-between border-b border-line bg-app-otr/5 px-4 py-2 text-sm">
              <span>Showing work orders created from Apex OTR</span>
              <button className="text-ink-muted hover:text-ink" onClick={() => { const p = new URLSearchParams(params); p.delete('source'); setParams(p) }}>
                Clear
              </button>
            </div>
          )}
          {workPending ? (
            <ListSkeleton />
          ) : rows.length === 0 ? (
            <EmptyState icon={<ClipboardList className="size-8" />} title="No work orders here" description="Nothing in this status right now." />
          ) : (
            <ul className="divide-y divide-line">
              {workPage.items.map((w) => (
                <li key={w.id}>
                  <Link to={`/shop/work-orders/${w.id}`} className="flex flex-col gap-2 px-4 py-3 hover:bg-surface-2 sm:flex-row sm:items-center sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">
                          {w.ref} · {w.unitNumber}
                        </span>
                        {w.source === 'otr' && (
                          <Badge tone="orange">
                            <Truck className="size-3" aria-hidden /> From {incidentRef(w.sourceIncidentId) ?? 'OTR'}
                          </Badge>
                        )}
                        {w.source !== 'otr' && <span className="text-xs text-ink-faint">{WORK_ORDER_SOURCE_LABEL[w.source]}</span>}
                      </div>
                      <p className="truncate text-sm text-ink-muted">{w.complaint}</p>
                      <p className="text-xs text-ink-faint">
                        {w.customer} · {techName(w.technicianId)}
                        {w.bay ? ` · ${w.bay}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={w.priority} />
                      <WorkOrderStatusBadge status={w.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pagination page={workPage.page} pageCount={workPage.pageCount} total={workPage.total} start={workPage.start} end={workPage.end} onPage={workPage.setPage} label="work orders" />
        </Card>

        <Card>
          <CardHeader title="Incoming units" subtitle="Expected arrivals today" icon={<Truck className="size-4" />} />
          {incomingPending ? (
            <ListSkeleton rows={3} />
          ) : incoming.length === 0 ? (
            <EmptyState title="No units expected" />
          ) : (
            <ul className="divide-y divide-line">
              {incomingPage.items.map((w) => {
                const late = w.expectedArrival && new Date(w.expectedArrival) < now
                return (
                  <li key={w.id}>
                    <Link to={`/shop/work-orders/${w.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-2">
                      <div>
                        <p className="font-medium">{w.unitNumber}</p>
                        <p className="text-xs text-ink-muted">
                          {WORK_ORDER_SOURCE_LABEL[w.source]} · {w.ref}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        <p className={late ? 'text-red-300' : 'text-ink'}>{w.expectedArrival ? formatTime(w.expectedArrival) : '—'}</p>
                        <p className="text-xs text-ink-faint">{w.expectedArrival ? (late ? `late · ${formatRelative(w.expectedArrival, now)}` : formatRelative(w.expectedArrival, now)) : ''}</p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          <Pagination page={incomingPage.page} pageCount={incomingPage.pageCount} total={incomingPage.total} start={incomingPage.start} end={incomingPage.end} onPage={incomingPage.setPage} label="incoming units" />
        </Card>
      </div>
    </>
  )
}
