import { Badge, type Tone } from '@/components/ui/Badge'
import { PRIORITY_LABEL, type Priority } from '@/domain/common'
import { INCIDENT_STATUS_LABEL, type IncidentStatus, type SlaStatus } from '@/domain/otr'
import { WORK_ORDER_STATUS_LABEL, type WorkOrderStatus } from '@/domain/shop'
import { formatMinutes } from '@/lib/format'

const PRIORITY_TONE: Record<Priority, Tone> = { critical: 'red', high: 'orange', medium: 'amber', low: 'neutral' }

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge tone={PRIORITY_TONE[priority]}>{PRIORITY_LABEL[priority]}</Badge>
}

const INCIDENT_TONE: Record<IncidentStatus, Tone> = {
  reported: 'red',
  dispatched: 'amber',
  en_route: 'amber',
  on_scene: 'blue',
  resolved: 'green',
  transferred_to_shop: 'violet',
  cancelled: 'neutral',
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <Badge tone={INCIDENT_TONE[status]} dot>
      {INCIDENT_STATUS_LABEL[status]}
    </Badge>
  )
}

const WO_TONE: Record<WorkOrderStatus, Tone> = {
  incoming: 'violet',
  checked_in: 'blue',
  in_progress: 'amber',
  waiting_parts: 'orange',
  ready_to_invoice: 'green',
  invoiced: 'neutral',
}

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <Badge tone={WO_TONE[status]} dot>
      {WORK_ORDER_STATUS_LABEL[status]}
    </Badge>
  )
}

export function SlaBadge({ sla }: { sla: SlaStatus }) {
  switch (sla.state) {
    case 'breached':
      return <Badge tone="red">SLA breached {formatMinutes(-(sla.minutesRemaining ?? 0))}</Badge>
    case 'warning':
      return <Badge tone="amber">{formatMinutes(sla.minutesRemaining ?? 0)} to SLA</Badge>
    case 'ok':
      return <Badge tone="green">{formatMinutes(sla.minutesRemaining ?? 0)} to SLA</Badge>
    case 'met':
      return <Badge tone="neutral">SLA met</Badge>
    case 'missed':
      return <Badge tone="neutral">SLA missed</Badge>
  }
}
