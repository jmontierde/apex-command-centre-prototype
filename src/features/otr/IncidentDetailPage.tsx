import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Ban, MapPin, Phone, Truck, Wrench } from 'lucide-react'
import { IncidentStatusBadge, PriorityBadge, SlaBadge, WorkOrderStatusBadge } from '@/components/domain/badges'
import { NoteForm } from '@/components/domain/NoteForm'
import { Timeline } from '@/components/domain/Timeline'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Dialog } from '@/components/ui/Dialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { controlClass } from '@/components/ui/controlClass'
import { CONVERTIBLE_STATUSES, INCIDENT_STATUS_LABEL, INCIDENT_TRANSITIONS, ISSUE_TYPE_LABEL, canConvertToWorkOrder, getDispatchSla, isIncidentActive, type Incident, type IncidentStatus } from '@/domain/otr'
import { useNow } from '@/hooks/useNow'
import { formatDateTime } from '@/lib/format'
import { useCommands, useIncident, useProviders, useWorkOrder } from '@/services/operations'
import { runCommand } from '@/services/runCommand'
import { IncidentStatusStepper } from './IncidentStatusStepper'

const ACTION_LABEL: Partial<Record<IncidentStatus, string>> = {
  en_route: 'Mark provider en route',
  on_scene: 'Mark on scene',
  resolved: 'Resolve roadside',
}

export function IncidentDetailPage() {
  const { id } = useParams()
  const incident = useIncident(id)
  const now = useNow()

  if (!incident) {
    return (
      <Card>
        <EmptyState title="Incident not found" description="It may have been removed when demo data was reset." action={<ButtonLink to="/otr">Back to queue</ButtonLink>} />
      </Card>
    )
  }

  const sla = getDispatchSla(incident, now)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Link to="/otr" className="text-sm text-ink-muted hover:text-ink">
          ← Incident queue
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            {incident.ref} <span className="text-ink-muted">· {incident.unitNumber}</span>
          </h2>
          <IncidentStatusBadge status={incident.status} />
          <PriorityBadge priority={incident.priority} />
          <SlaBadge sla={sla} />
        </div>
        <IncidentStatusStepper status={incident.status} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <IncidentDetailsCard incident={incident} />
          <Card>
            <CardHeader title="Activity log" subtitle="Every status change and note, with who did it" />
            <CardBody className="flex flex-col gap-5">
              <IncidentNoteForm incidentId={incident.id} />
              <Timeline entries={incident.timeline} now={now} />
            </CardBody>
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <StatusActionsCard incident={incident} />
          <ShopHandOffCard incident={incident} />
        </div>
      </div>
    </div>
  )
}

function IncidentDetailsCard({ incident }: { incident: Incident }) {
  const providers = useProviders()
  const provider = providers.find((p) => p.id === incident.providerId)
  return (
    <Card>
      <CardHeader title={ISSUE_TYPE_LABEL[incident.issueType]} subtitle={incident.customer} icon={<Truck className="size-4" />} />
      <CardBody className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed text-ink">{incident.description}</p>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Detail label="Location" value={<span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-ink-faint" aria-hidden />{incident.location}</span>} />
          <Detail label="Driver" value={<span className="inline-flex items-center gap-1.5">{incident.driverName} <Phone className="size-3.5 text-ink-faint" aria-hidden /> <a className="hover:underline" href={`tel:${incident.driverPhone}`}>{incident.driverPhone}</a></span>} />
          <Detail label="Reported" value={formatDateTime(incident.reportedAt)} />
          <Detail label="Dispatched" value={incident.dispatchedAt ? formatDateTime(incident.dispatchedAt) : 'Not yet'} />
          <Detail label="Service provider" value={provider ? `${provider.name} · ${provider.phone}` : 'Unassigned'} />
          <Detail label="Closed" value={incident.closedAt ? formatDateTime(incident.closedAt) : '—'} />
        </dl>
      </CardBody>
    </Card>
  )
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-0.5 text-ink">{value}</dd>
    </div>
  )
}

function IncidentNoteForm({ incidentId }: { incidentId: string }) {
  const commands = useCommands()
  return <NoteForm onSubmit={(note) => runCommand(() => commands.addIncidentNote(incidentId, note)).ok} />
}

function StatusActionsCard({ incident }: { incident: Incident }) {
  const commands = useCommands()
  const providers = useProviders()
  const [providerId, setProviderId] = useState(providers[0]?.id ?? '')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const next = INCIDENT_TRANSITIONS[incident.status].filter((s) => s !== 'cancelled')
  const canCancel = INCIDENT_TRANSITIONS[incident.status].includes('cancelled')

  const move = (to: IncidentStatus, opts?: { providerId?: string; note?: string }) =>
    runCommand(() => commands.changeIncidentStatus(incident.id, to, opts), `${incident.ref} → ${INCIDENT_STATUS_LABEL[to]}`)

  return (
    <Card>
      <CardHeader title="Update status" subtitle={isIncidentActive(incident) ? 'Next steps for this call' : 'This incident is closed'} />
      <CardBody className="flex flex-col gap-3">
        {next.includes('dispatched') && (
          <div className="flex flex-col gap-2">
            <label htmlFor="provider" className="text-sm font-medium">
              Service provider
            </label>
            <select id="provider" value={providerId} onChange={(e) => setProviderId(e.target.value)} className={controlClass}>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.region} · ~{p.etaMinutes} min
                </option>
              ))}
            </select>
            <Button variant="primary" onClick={() => move('dispatched', { providerId })} disabled={!providerId}>
              Dispatch provider
            </Button>
          </div>
        )}
        {next
          .filter((s) => s !== 'dispatched')
          .map((s) => (
            <Button key={s} variant={s === 'resolved' ? 'secondary' : 'primary'} onClick={() => move(s)}>
              {ACTION_LABEL[s] ?? INCIDENT_STATUS_LABEL[s]}
            </Button>
          ))}
        {next.length === 0 && <p className="text-sm text-ink-muted">No further status changes. The full history is in the activity log.</p>}
        {canCancel && (
          <Button variant="ghost" size="sm" onClick={() => setCancelOpen(true)} icon={<Ban className="size-4" aria-hidden />}>
            Cancel incident
          </Button>
        )}
      </CardBody>

      <Dialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={`Cancel ${incident.ref}?`}
        description="The incident will be closed and removed from the active queue."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Keep open
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                move('cancelled', { note: cancelReason })
                setCancelOpen(false)
              }}
            >
              Cancel incident
            </Button>
          </>
        }
      >
        <label htmlFor="cancel-reason" className="text-sm font-medium">
          Reason (optional)
        </label>
        <input id="cancel-reason" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className={`${controlClass} mt-1.5`} placeholder="e.g. Driver resolved it themselves" />
      </Dialog>
    </Card>
  )
}

function ShopHandOffCard({ incident }: { incident: Incident }) {
  const commands = useCommands()
  const workOrder = useWorkOrder(incident.workOrderId ?? undefined)
  const [open, setOpen] = useState(false)

  if (workOrder) {
    return (
      <Card className="border-app-shop/40">
        <CardHeader title="Transferred to Apex Shop" icon={<Wrench className="size-4 text-app-shop" />} />
        <CardBody className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">{workOrder.ref}</span>
            <WorkOrderStatusBadge status={workOrder.status} />
          </div>
          <p className="text-sm text-ink-muted">{workOrder.complaint}</p>
          {workOrder.expectedArrival && workOrder.status === 'incoming' && <p className="text-xs text-ink-faint">Expected at shop {formatDateTime(workOrder.expectedArrival)}</p>}
          <ButtonLink to={`/shop/work-orders/${workOrder.id}`} variant="secondary" icon={<ArrowRight className="size-4" aria-hidden />}>
            Open work order in Shop
          </ButtonLink>
        </CardBody>
      </Card>
    )
  }

  const convertible = canConvertToWorkOrder(incident)
  if (!convertible && !isIncidentActive(incident)) return null

  return (
    <Card>
      <CardHeader title="Needs shop repair?" icon={<Wrench className="size-4 text-app-shop" />} />
      <CardBody className="flex flex-col gap-3">
        <p className="text-sm text-ink-muted">
          Create an Apex Shop work order from this incident. Unit, customer, complaint and priority carry over, and both records stay linked.
        </p>
        <Button variant="secondary" disabled={!convertible} onClick={() => setOpen(true)} icon={<Wrench className="size-4" aria-hidden />}>
          Transfer to Apex Shop
        </Button>
        {!convertible && <p className="text-xs text-ink-faint">Available once a provider is dispatched ({CONVERTIBLE_STATUSES.map((s) => INCIDENT_STATUS_LABEL[s]).join(', ')}).</p>}
      </CardBody>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create Apex Shop work order?"
        description={`${incident.ref} will be closed as "Transferred to Shop" and a linked work order will be created as Incoming.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Not yet
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false)
                runCommand(() => commands.convertIncident(incident.id), 'Work order created in Apex Shop and linked to this incident.')
              }}
            >
              Create work order
            </Button>
          </>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-ink-faint">Unit</dt>
          <dd>{incident.unitNumber}</dd>
          <dt className="text-ink-faint">Customer</dt>
          <dd>{incident.customer}</dd>
          <dt className="text-ink-faint">Complaint</dt>
          <dd>
            {ISSUE_TYPE_LABEL[incident.issueType]}: {incident.description}
          </dd>
        </dl>
      </Dialog>
    </Card>
  )
}
