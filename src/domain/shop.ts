import type { IsoDateTime, Priority, TimelineEntry } from './common'

/**
 * Work order lifecycle in Apex Shop.
 *
 * incoming -> checked_in -> in_progress <-> waiting_parts
 *                               \-> ready_to_invoice -> invoiced
 */
export type WorkOrderStatus =
  | 'incoming'
  | 'checked_in'
  | 'in_progress'
  | 'waiting_parts'
  | 'ready_to_invoice'
  | 'invoiced'

export const WORK_ORDER_STATUS_LABEL: Record<WorkOrderStatus, string> = {
  incoming: 'Incoming',
  checked_in: 'Checked in',
  in_progress: 'In progress',
  waiting_parts: 'Waiting on parts',
  ready_to_invoice: 'Ready to invoice',
  invoiced: 'Invoiced',
}

export const WORK_ORDER_STATUS_ORDER: readonly WorkOrderStatus[] = [
  'incoming',
  'checked_in',
  'in_progress',
  'waiting_parts',
  'ready_to_invoice',
  'invoiced',
]

export const WORK_ORDER_TRANSITIONS: Record<WorkOrderStatus, readonly WorkOrderStatus[]> = {
  incoming: ['checked_in'],
  checked_in: ['in_progress'],
  in_progress: ['waiting_parts', 'ready_to_invoice'],
  waiting_parts: ['in_progress'],
  ready_to_invoice: ['invoiced', 'in_progress'],
  invoiced: [],
}

export function canTransitionWorkOrder(from: WorkOrderStatus, to: WorkOrderStatus): boolean {
  return WORK_ORDER_TRANSITIONS[from].includes(to)
}

export type WorkOrderSource = 'walk_in' | 'otr' | 'rail' | 'scheduled'

export const WORK_ORDER_SOURCE_LABEL: Record<WorkOrderSource, string> = {
  walk_in: 'Walk-in',
  otr: 'Apex OTR',
  rail: 'Apex Rail',
  scheduled: 'Scheduled PM',
}

export interface WorkOrder {
  id: string
  /** Human-readable reference, e.g. WO-2318. */
  ref: string
  unitNumber: string
  customer: string
  complaint: string
  priority: Priority
  status: WorkOrderStatus
  source: WorkOrderSource
  /** Back-link to the OTR incident this work order was created from. */
  sourceIncidentId: string | null
  technicianId: string | null
  bay: string | null
  estimateHours: number
  expectedArrival: IsoDateTime | null
  createdAt: IsoDateTime
  timeline: TimelineEntry[]
}

export interface Technician {
  id: string
  name: string
  specialty: string
  shift: 'day' | 'night'
}

export interface InventoryItem {
  sku: string
  name: string
  onHand: number
  reorderPoint: number
  unitCost: number
}

export function isLowStock(item: InventoryItem): boolean {
  return item.onHand <= item.reorderPoint
}

export function isWorkOrderOpen(wo: Pick<WorkOrder, 'status'>): boolean {
  return wo.status !== 'invoiced'
}
