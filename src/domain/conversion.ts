import type { IsoDateTime, Priority } from './common'
import { ISSUE_TYPE_LABEL, canConvertToWorkOrder, type Incident, type ServiceProvider } from './otr'
import type { WorkOrder } from './shop'

/** Default bench-time estimate per issue type, used to seed the shop estimate. */
const ESTIMATE_HOURS: Record<Incident['issueType'], number> = {
  tire: 1.5,
  brakes: 3,
  reefer_unit: 4,
  electrical: 2,
  air_system: 2.5,
  suspension: 4,
  landing_gear: 3,
  other: 2,
}

/** Tow-in arrival estimate, in minutes after conversion, by priority. */
const ARRIVAL_MINUTES: Record<Priority, number> = {
  critical: 90,
  high: 120,
  medium: 180,
  low: 240,
}

export class ConversionError extends Error {
  override name = 'ConversionError'
}

export interface ConversionInput {
  incident: Incident
  provider: ServiceProvider | null
  workOrderId: string
  workOrderRef: string
  now: IsoDateTime
  actor: string
}

/**
 * Converts an OTR incident into an Apex Shop work order.
 *
 * Pure: returns the new work order plus the updated incident; callers decide
 * how to persist both (today a Zustand store, tomorrow an API transaction).
 */
export function convertIncidentToWorkOrder(input: ConversionInput): {
  workOrder: WorkOrder
  incident: Incident
} {
  const { incident, provider, workOrderId, workOrderRef, now, actor } = input

  if (!canConvertToWorkOrder(incident)) {
    throw new ConversionError(
      incident.workOrderId
        ? `${incident.ref} has already been converted to a work order.`
        : `${incident.ref} cannot be converted while "${incident.status}".`,
    )
  }

  const arrival = new Date(new Date(now).getTime() + ARRIVAL_MINUTES[incident.priority] * 60000)
  const providerNote = provider ? ` Towed in by ${provider.name}.` : ''

  const workOrder: WorkOrder = {
    id: workOrderId,
    ref: workOrderRef,
    unitNumber: incident.unitNumber,
    customer: incident.customer,
    complaint: `${ISSUE_TYPE_LABEL[incident.issueType]}: ${incident.description}`,
    priority: incident.priority,
    status: 'incoming',
    source: 'otr',
    sourceIncidentId: incident.id,
    technicianId: null,
    bay: null,
    estimateHours: ESTIMATE_HOURS[incident.issueType],
    expectedArrival: arrival.toISOString(),
    createdAt: now,
    timeline: [
      {
        id: `${workOrderId}-t0`,
        at: now,
        kind: 'created',
        actor,
        message: `Created from roadside incident ${incident.ref} at ${incident.location}.${providerNote}`,
      },
    ],
  }

  const updatedIncident: Incident = {
    ...incident,
    status: 'transferred_to_shop',
    workOrderId,
    closedAt: now,
    timeline: [
      ...incident.timeline,
      {
        id: `${incident.id}-t${incident.timeline.length}`,
        at: now,
        kind: 'link',
        actor,
        message: `Transferred to Apex Shop as work order ${workOrderRef}.`,
      },
    ],
  }

  return { workOrder, incident: updatedIncident }
}
