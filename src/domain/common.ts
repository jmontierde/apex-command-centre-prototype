/** Shared domain primitives used by every Apex application. */

export type AppId = 'shop' | 'rail' | 'otr' | 'ai'

export type Priority = 'critical' | 'high' | 'medium' | 'low'

export const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/** ISO-8601 timestamp string. Kept as a string so state stays JSON-serialisable. */
export type IsoDateTime = string

export type TimelineKind = 'created' | 'status' | 'note' | 'assignment' | 'link' | 'alert'

/** A single entry in an entity's audit trail (incident, work order, rail unit). */
export interface TimelineEntry {
  id: string
  at: IsoDateTime
  kind: TimelineKind
  message: string
  actor: string
}

export type Role = 'owner' | 'dispatcher' | 'shop_manager' | 'rail_analyst'

export interface Employee {
  id: string
  name: string
  initials: string
  role: Role
  title: string
}

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner / Operations',
  dispatcher: 'OTR Dispatcher',
  shop_manager: 'Shop Manager',
  rail_analyst: 'Rail Analyst',
}
