import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IncidentStatusBadge, SlaBadge } from '@/components/domain/badges'
import { ButtonLink } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { getDispatchSla } from '@/domain/otr'
import { DEFAULT_QUEUE_QUERY, queryIncidents } from '@/features/otr/queue'
import { useIncidents } from '@/services/operations'
import type { WidgetProps } from './types'

export function OtrQueueWidget({ now }: WidgetProps) {
  const incidents = useIncidents()
  const rows = queryIncidents(incidents, DEFAULT_QUEUE_QUERY, now).slice(0, 5)
  return (
    <Card>
      <CardHeader
        title="Live roadside queue"
        subtitle="Most urgent first"
        action={
          <ButtonLink to="/otr/incidents/new" size="sm" variant="primary" icon={<Plus className="size-4" aria-hidden />}>
            New
          </ButtonLink>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No active calls" />
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((i) => (
            <li key={i.id}>
              <Link to={`/otr/incidents/${i.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-surface-2 sm:px-5">
                <span className="font-medium">
                  {i.ref} · {i.unitNumber}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{i.location}</span>
                <IncidentStatusBadge status={i.status} />
                <SlaBadge sla={getDispatchSla(i, now)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
