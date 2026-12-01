/**
 * Pure state-transition "commands" for OTR incidents and Shop work orders.
 * Each takes the current entity plus context and returns a NEW entity, or
 * throws a WorkflowError. The store (or a future API) only persists results.
 */
import type { IsoDateTime, TimelineEntry } from './common'
import {
  INCIDENT_STATUS_LABEL,
  canTransition,
  type Incident,
  type IncidentDraft,
  type IncidentStatus,
  type ServiceProvider,
} from './otr'
import { WORK_ORDER_STATUS_LABEL, canTransitionWorkOrder, type Technician, type WorkOrder, type WorkOrderStatus } from './shop'

export class WorkflowError extends Error {
  override name = 'WorkflowError'
}

export interface CommandContext {
  now: IsoDateTime
  actor: string
}

function entry(ownerId: string, timeline: TimelineEntry[], ctx: CommandContext, kind: TimelineEntry['kind'], message: string): TimelineEntry {
  return { id: `${ownerId}-t${timeline.length}`, at: ctx.now, kind, actor: ctx.actor, message }
}

/** Normalise a validated draft into a new incident. */
export function createIncident(draft: IncidentDraft, ids: { id: string; ref: string }, ctx: CommandContext): Incident {
  if (!draft.issueType) throw new WorkflowError('Issue type is required.')
  return {
    id: ids.id,
    ref: ids.ref,
    unitNumber: draft.unitNumber.trim().toUpperCase(),
    customer: draft.customer.trim(),
    driverName: draft.driverName.trim(),
    driverPhone: draft.driverPhone.trim(),
    location: draft.location.trim(),
    issueType: draft.issueType,
    description: draft.description.trim(),
    priority: draft.priority,
    status: 'reported',
    providerId: null,
    reportedAt: ctx.now,
    dispatchedAt: null,
    closedAt: null,
    workOrderId: null,
    timeline: [{ id: `${ids.id}-t0`, at: ctx.now, kind: 'created', actor: ctx.actor, message: 'Incident created in Apex OTR.' }],
  }
}

/**
 * Move an incident to a new status. Dispatching requires a provider, which is
 * assigned in the same step so the SLA clock and the audit trail agree.
 */
export function changeIncidentStatus(
  incident: Incident,
  to: IncidentStatus,
  ctx: CommandContext & { provider?: ServiceProvider | null; note?: string },
): Incident {
  if (!canTransition(incident.status, to)) {
    throw new WorkflowError(
      `Cannot move ${incident.ref} from "${INCIDENT_STATUS_LABEL[incident.status]}" to "${INCIDENT_STATUS_LABEL[to]}".`,
    )
  }
  const provider = ctx.provider ?? null
  if (to === 'dispatched' && !provider && !incident.providerId) {
    throw new WorkflowError('Select a service provider before dispatching.')
  }

  const next: Incident = { ...incident, status: to, timeline: [...incident.timeline] }
  let message = `Status → ${INCIDENT_STATUS_LABEL[to]}`
  if (to === 'dispatched') {
    next.dispatchedAt = ctx.now
    if (provider) {
      next.providerId = provider.id
      message += ` (${provider.name})`
    }
  }
  if (to === 'resolved' || to === 'cancelled') next.closedAt = ctx.now
  message += '.'
  if (ctx.note?.trim()) message += ` ${ctx.note.trim()}`

  next.timeline.push(entry(incident.id, incident.timeline, ctx, 'status', message))
  return next
}

export function addIncidentNote(incident: Incident, note: string, ctx: CommandContext): Incident {
  const text = note.trim()
  if (!text) throw new WorkflowError('Note cannot be empty.')
  return { ...incident, timeline: [...incident.timeline, entry(incident.id, incident.timeline, ctx, 'note', text)] }
}

export function changeWorkOrderStatus(wo: WorkOrder, to: WorkOrderStatus, ctx: CommandContext): WorkOrder {
  if (!canTransitionWorkOrder(wo.status, to)) {
    throw new WorkflowError(
      `Cannot move ${wo.ref} from "${WORK_ORDER_STATUS_LABEL[wo.status]}" to "${WORK_ORDER_STATUS_LABEL[to]}".`,
    )
  }
  if (to === 'in_progress' && !wo.technicianId) {
    throw new WorkflowError('Assign a technician before starting work.')
  }
  return {
    ...wo,
    status: to,
    timeline: [...wo.timeline, entry(wo.id, wo.timeline, ctx, 'status', `Status → ${WORK_ORDER_STATUS_LABEL[to]}.`)],
  }
}

export function assignTechnician(wo: WorkOrder, tech: Technician, ctx: CommandContext & { bay?: string | null }): WorkOrder {
  const bay = ctx.bay === undefined ? wo.bay : ctx.bay
  return {
    ...wo,
    technicianId: tech.id,
    bay,
    timeline: [
      ...wo.timeline,
      entry(wo.id, wo.timeline, ctx, 'assignment', `Assigned to ${tech.name}${bay ? ` in ${bay}` : ''}.`),
    ],
  }
}

export function addWorkOrderNote(wo: WorkOrder, note: string, ctx: CommandContext): WorkOrder {
  const text = note.trim()
  if (!text) throw new WorkflowError('Note cannot be empty.')
  return { ...wo, timeline: [...wo.timeline, entry(wo.id, wo.timeline, ctx, 'note', text)] }
}
