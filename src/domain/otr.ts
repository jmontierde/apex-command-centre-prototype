import type { IsoDateTime, Priority, TimelineEntry } from './common'

/**
 * Lifecycle of a roadside breakdown incident.
 *
 *  reported -> dispatched -> en_route -> on_scene -> resolved
 *                                              \-> transferred_to_shop  (via conversion)
 *  any active status -> cancelled
 */
export type IncidentStatus =
  | 'reported'
  | 'dispatched'
  | 'en_route'
  | 'on_scene'
  | 'resolved'
  | 'transferred_to_shop'
  | 'cancelled'

export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = {
  reported: 'Reported',
  dispatched: 'Provider dispatched',
  en_route: 'Provider en route',
  on_scene: 'On scene',
  resolved: 'Resolved roadside',
  transferred_to_shop: 'Transferred to Shop',
  cancelled: 'Cancelled',
}

export const ACTIVE_INCIDENT_STATUSES: readonly IncidentStatus[] = [
  'reported',
  'dispatched',
  'en_route',
  'on_scene',
]

/** Allowed manual status transitions. `transferred_to_shop` is only reachable via conversion. */
export const INCIDENT_TRANSITIONS: Record<IncidentStatus, readonly IncidentStatus[]> = {
  reported: ['dispatched', 'cancelled'],
  dispatched: ['en_route', 'cancelled'],
  en_route: ['on_scene', 'cancelled'],
  on_scene: ['resolved', 'cancelled'],
  resolved: [],
  transferred_to_shop: [],
  cancelled: [],
}

export type IssueType =
  | 'tire'
  | 'brakes'
  | 'reefer_unit'
  | 'electrical'
  | 'air_system'
  | 'suspension'
  | 'landing_gear'
  | 'other'

export const ISSUE_TYPE_LABEL: Record<IssueType, string> = {
  tire: 'Tire / wheel',
  brakes: 'Brakes',
  reefer_unit: 'Reefer unit',
  electrical: 'Electrical / lights',
  air_system: 'Air system',
  suspension: 'Suspension',
  landing_gear: 'Landing gear',
  other: 'Other',
}

export interface ServiceProvider {
  id: string
  name: string
  region: string
  phone: string
  etaMinutes: number
  rating: number
}

export interface Incident {
  id: string
  /** Human-readable reference, e.g. OTR-1042. */
  ref: string
  unitNumber: string
  customer: string
  driverName: string
  driverPhone: string
  location: string
  issueType: IssueType
  description: string
  priority: Priority
  status: IncidentStatus
  providerId: string | null
  reportedAt: IsoDateTime
  dispatchedAt: IsoDateTime | null
  closedAt: IsoDateTime | null
  /** Set when the incident has been converted into a Shop work order. */
  workOrderId: string | null
  timeline: TimelineEntry[]
}

export interface IncidentDraft {
  unitNumber: string
  customer: string
  driverName: string
  driverPhone: string
  location: string
  issueType: IssueType | ''
  description: string
  priority: Priority
}

export const EMPTY_INCIDENT_DRAFT: IncidentDraft = {
  unitNumber: '',
  customer: '',
  driverName: '',
  driverPhone: '',
  location: '',
  issueType: '',
  description: '',
  priority: 'medium',
}

export type IncidentDraftErrors = Partial<Record<keyof IncidentDraft, string>>

const UNIT_PATTERN = /^[A-Z]{2,4}-?\d{2,5}$/
const PHONE_DIGITS_MIN = 10

/** Pure validation used by the create form (and reusable server-side). */
export function validateIncidentDraft(draft: IncidentDraft): IncidentDraftErrors {
  const errors: IncidentDraftErrors = {}
  const unit = draft.unitNumber.trim().toUpperCase()

  if (!unit) errors.unitNumber = 'Unit number is required.'
  else if (!UNIT_PATTERN.test(unit)) errors.unitNumber = 'Use a unit format like TR-204 or RF118.'

  if (draft.customer.trim().length < 2) errors.customer = 'Customer / carrier is required.'
  if (draft.driverName.trim().length < 2) errors.driverName = 'Driver name is required.'

  const digits = draft.driverPhone.replace(/\D/g, '')
  if (!digits) errors.driverPhone = 'Driver phone is required.'
  else if (digits.length < PHONE_DIGITS_MIN) errors.driverPhone = 'Enter a 10-digit phone number.'

  if (draft.location.trim().length < 3) errors.location = 'Location is required (highway, exit or city).'
  if (!draft.issueType) errors.issueType = 'Select the type of issue.'
  if (draft.description.trim().length < 10)
    errors.description = 'Describe the problem in at least 10 characters.'

  return errors
}

export function isDraftValid(errors: IncidentDraftErrors): boolean {
  return Object.keys(errors).length === 0
}

export function canTransition(from: IncidentStatus, to: IncidentStatus): boolean {
  return INCIDENT_TRANSITIONS[from].includes(to)
}

export function isIncidentActive(incident: Pick<Incident, 'status'>): boolean {
  return ACTIVE_INCIDENT_STATUSES.includes(incident.status)
}

/** Statuses from which an incident can be handed to the shop. */
export const CONVERTIBLE_STATUSES: readonly IncidentStatus[] = ['dispatched', 'en_route', 'on_scene']

export function canConvertToWorkOrder(incident: Pick<Incident, 'status' | 'workOrderId'>): boolean {
  return incident.workOrderId === null && CONVERTIBLE_STATUSES.includes(incident.status)
}

// ---------------------------------------------------------------------------
// Dispatch SLA
// ---------------------------------------------------------------------------

/** Minutes allowed between "reported" and "dispatched", by priority. */
export const DISPATCH_SLA_MINUTES: Record<Priority, number> = {
  critical: 15,
  high: 30,
  medium: 60,
  low: 120,
}

export type SlaState = 'ok' | 'warning' | 'breached' | 'met' | 'missed'

export interface SlaStatus {
  state: SlaState
  /** Minutes remaining (negative when breached). Null once dispatch has happened. */
  minutesRemaining: number | null
  targetMinutes: number
}

/**
 * Dispatch SLA for an incident at a given moment. `now` is injected so the
 * function stays pure and testable.
 */
export function getDispatchSla(
  incident: Pick<Incident, 'priority' | 'reportedAt' | 'dispatchedAt' | 'status'>,
  now: Date,
): SlaStatus {
  const target = DISPATCH_SLA_MINUTES[incident.priority]
  const reported = new Date(incident.reportedAt).getTime()

  if (incident.dispatchedAt) {
    const took = (new Date(incident.dispatchedAt).getTime() - reported) / 60000
    return { state: took <= target ? 'met' : 'missed', minutesRemaining: null, targetMinutes: target }
  }
  if (incident.status === 'cancelled') {
    return { state: 'met', minutesRemaining: null, targetMinutes: target }
  }

  const elapsed = (now.getTime() - reported) / 60000
  const remaining = Math.round(target - elapsed)
  const state: SlaState = remaining < 0 ? 'breached' : remaining <= target * 0.25 ? 'warning' : 'ok'
  return { state, minutesRemaining: remaining, targetMinutes: target }
}
