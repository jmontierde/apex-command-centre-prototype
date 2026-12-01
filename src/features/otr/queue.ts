import { PRIORITY_ORDER, type Priority } from '@/domain/common'
import { getDispatchSla, isIncidentActive, type Incident, type IncidentStatus } from '@/domain/otr'

export type QueueStatusFilter = 'active' | 'all' | IncidentStatus
export type QueueSort = 'urgency' | 'newest' | 'priority'

export interface QueueQuery {
  status: QueueStatusFilter
  priority: Priority | 'all'
  search: string
  sort: QueueSort
}

export const DEFAULT_QUEUE_QUERY: QueueQuery = { status: 'active', priority: 'all', search: '', sort: 'urgency' }

/**
 * "Urgency" puts un-dispatched incidents first ordered by SLA minutes left
 * (most overdue at the top), then everything else by priority and age.
 */
function urgencyScore(i: Incident, now: Date): number {
  const sla = getDispatchSla(i, now)
  if (isIncidentActive(i) && sla.minutesRemaining !== null) return sla.minutesRemaining - 100_000
  if (isIncidentActive(i)) return PRIORITY_ORDER[i.priority] * 1000 - new Date(i.reportedAt).getTime() / 1e10
  return 1_000_000 - new Date(i.reportedAt).getTime() / 1e10
}

export function queryIncidents(incidents: readonly Incident[], q: QueueQuery, now: Date): Incident[] {
  const needle = q.search.trim().toLowerCase()
  const filtered = incidents.filter((i) => {
    if (q.status === 'active' && !isIncidentActive(i)) return false
    if (q.status !== 'active' && q.status !== 'all' && i.status !== q.status) return false
    if (q.priority !== 'all' && i.priority !== q.priority) return false
    if (needle) {
      const hay = `${i.ref} ${i.unitNumber} ${i.customer} ${i.location} ${i.driverName}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })

  const byNewest = (a: Incident, b: Incident) => b.reportedAt.localeCompare(a.reportedAt)
  switch (q.sort) {
    case 'newest':
      return filtered.sort(byNewest)
    case 'priority':
      return filtered.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || byNewest(a, b))
    case 'urgency':
      return filtered.sort((a, b) => urgencyScore(a, now) - urgencyScore(b, now))
  }
}
