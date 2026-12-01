import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Truck, UserCog } from 'lucide-react'
import { IncidentStatusBadge, PriorityBadge, WorkOrderStatusBadge } from '@/components/domain/badges'
import { NoteForm } from '@/components/domain/NoteForm'
import { Timeline } from '@/components/domain/Timeline'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { controlClass } from '@/components/ui/controlClass'
import { WORK_ORDER_SOURCE_LABEL, WORK_ORDER_STATUS_LABEL, WORK_ORDER_STATUS_ORDER, WORK_ORDER_TRANSITIONS, type WorkOrder } from '@/domain/shop'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import { useCommands, useIncident, useTechnicians, useWorkOrder } from '@/services/operations'
import { runCommand } from '@/services/runCommand'

const BAYS = ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4', 'Bay 5', 'Yard']

export function WorkOrderDetailPage() {
  const { id } = useParams()
  const wo = useWorkOrder(id)
  const now = useNow()
  const commands = useCommands()

  if (!wo) {
    return (
      <Card>
        <EmptyState title="Work order not found" action={<ButtonLink to="/shop">Back to work orders</ButtonLink>} />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Link to="/shop" className="text-sm text-ink-muted hover:text-ink">
          ← Work orders
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            {wo.ref} <span className="text-ink-muted">· {wo.unitNumber}</span>
          </h2>
          <WorkOrderStatusBadge status={wo.status} />
          <PriorityBadge priority={wo.priority} />
        </div>
        <ol className="flex flex-wrap gap-1" aria-label="Work order progress">
          {WORK_ORDER_STATUS_ORDER.map((s, i) => {
            const current = WORK_ORDER_STATUS_ORDER.indexOf(wo.status)
            return (
              <li key={s} aria-current={i === current ? 'step' : undefined} className={cn('rounded-full px-2.5 py-1 text-xs', i < current ? 'bg-emerald-500/15 text-emerald-300' : i === current ? 'bg-app-shop/15 text-blue-200 ring-1 ring-app-shop/50' : 'bg-surface-2 text-ink-faint')}>
                {WORK_ORDER_STATUS_LABEL[s]}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card>
            <CardHeader title="Complaint" subtitle={`${wo.customer} · ${WORK_ORDER_SOURCE_LABEL[wo.source]}`} />
            <CardBody className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed">{wo.complaint}</p>
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-faint">Estimate</dt>
                  <dd>{wo.estimateHours} h labour</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-faint">Opened</dt>
                  <dd>{formatDateTime(wo.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-faint">Expected arrival</dt>
                  <dd>{wo.expectedArrival ? formatDateTime(wo.expectedArrival) : '—'}</dd>
                </div>
              </dl>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Activity log" />
            <CardBody className="flex flex-col gap-5">
              <NoteForm onSubmit={(note) => runCommand(() => commands.addWorkOrderNote(wo.id, note)).ok} />
              <Timeline entries={wo.timeline} now={now} />
            </CardBody>
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <SourceIncidentCard wo={wo} />
          <AssignmentCard key={wo.id} wo={wo} />
          <Card>
            <CardHeader title="Update status" />
            <CardBody className="flex flex-col gap-2">
              {WORK_ORDER_TRANSITIONS[wo.status].map((s, i) => (
                <Button key={s} variant={i === 0 ? 'primary' : 'secondary'} onClick={() => runCommand(() => commands.changeWorkOrderStatus(wo.id, s), `${wo.ref} → ${WORK_ORDER_STATUS_LABEL[s]}`)}>
                  {WORK_ORDER_STATUS_LABEL[s]}
                </Button>
              ))}
              {WORK_ORDER_TRANSITIONS[wo.status].length === 0 && <p className="text-sm text-ink-muted">Invoiced. No further changes.</p>}
              {wo.status === 'checked_in' && !wo.technicianId && <p className="text-xs text-ink-faint">Assign a technician before starting work.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function SourceIncidentCard({ wo }: { wo: WorkOrder }) {
  const incident = useIncident(wo.sourceIncidentId ?? undefined)
  if (!incident) return null
  return (
    <Card className="border-app-otr/40">
      <CardHeader title="Created from roadside incident" icon={<Truck className="size-4 text-app-otr" />} />
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium">{incident.ref}</span>
          <IncidentStatusBadge status={incident.status} />
        </div>
        <p className="text-sm text-ink-muted">{incident.location}</p>
        <p className="text-xs text-ink-faint">
          Driver {incident.driverName} · {incident.driverPhone}
        </p>
        <ButtonLink to={`/otr/incidents/${incident.id}`} variant="secondary">
          View incident in OTR
        </ButtonLink>
      </CardBody>
    </Card>
  )
}

function AssignmentCard({ wo }: { wo: WorkOrder }) {
  const technicians = useTechnicians()
  const commands = useCommands()
  const [techId, setTechId] = useState(wo.technicianId ?? technicians[0]?.id ?? '')
  const [bay, setBay] = useState(wo.bay ?? 'Bay 3')
  const current = technicians.find((t) => t.id === wo.technicianId)
  const disabled = wo.status === 'invoiced'

  return (
    <Card>
      <CardHeader title="Technician & bay" subtitle={current ? `${current.name}${wo.bay ? ` · ${wo.bay}` : ''}` : 'Unassigned'} icon={<UserCog className="size-4" />} />
      <CardBody className="flex flex-col gap-2">
        <label htmlFor="tech" className="sr-only">
          Technician
        </label>
        <select id="tech" value={techId} onChange={(e) => setTechId(e.target.value)} className={controlClass} disabled={disabled}>
          {technicians.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} · {t.specialty} ({t.shift})
            </option>
          ))}
        </select>
        <label htmlFor="bay" className="sr-only">
          Bay
        </label>
        <select id="bay" value={bay} onChange={(e) => setBay(e.target.value)} className={controlClass} disabled={disabled}>
          {BAYS.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <Button disabled={disabled || (techId === wo.technicianId && bay === wo.bay)} onClick={() => runCommand(() => commands.assignTechnician(wo.id, techId, bay), 'Assignment saved.')}>
          {current ? 'Reassign' : 'Assign'}
        </Button>
      </CardBody>
    </Card>
  )
}
