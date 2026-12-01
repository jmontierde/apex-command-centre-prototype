import type { AppId } from './common'
import type { OperationsData } from './operations'
import { getDispatchSla, isIncidentActive } from './otr'
import { RAIL_ALERT_LABEL, openRailAlerts } from './rail'
import { isLowStock } from './shop'
import { formatMinutes } from '@/lib/format'

export type AttentionSeverity = 'critical' | 'high' | 'medium'

export interface AttentionItem {
  id: string
  app: AppId
  severity: AttentionSeverity
  title: string
  detail: string
  href: string
  actionLabel: string
}

const SEVERITY_RANK: Record<AttentionSeverity, number> = { critical: 0, high: 1, medium: 2 }

/**
 * Cross-application "needs attention" feed. Derived (never stored) so it is
 * always consistent with the underlying data.
 */
export function deriveAttentionItems(data: OperationsData, now: Date): AttentionItem[] {
  const items: AttentionItem[] = []

  // OTR: dispatch SLA timers
  for (const incident of data.incidents) {
    if (!isIncidentActive(incident)) continue
    const sla = getDispatchSla(incident, now)
    if (sla.state === 'breached' || sla.state === 'warning') {
      const remaining = sla.minutesRemaining ?? 0
      items.push({
        id: `otr-sla-${incident.id}`,
        app: 'otr',
        severity: sla.state === 'breached' ? 'critical' : 'high',
        title: `${incident.ref} · ${incident.unitNumber} awaiting dispatch`,
        detail:
          sla.state === 'breached'
            ? `Dispatch SLA breached by ${formatMinutes(-remaining)} · ${incident.location}`
            : `${formatMinutes(remaining)} left on dispatch SLA · ${incident.location}`,
        href: `/otr/incidents/${incident.id}`,
        actionLabel: 'Dispatch',
      })
    }
  }

  // Rail: open (unacknowledged) telemetry alerts
  for (const unit of data.railUnits) {
    for (const alert of openRailAlerts(unit, now)) {
      items.push({
        id: `rail-${unit.id}-${alert.kind}`,
        app: 'rail',
        severity: alert.severity === 'critical' ? 'critical' : 'medium',
        title: `${unit.unitNumber} · ${RAIL_ALERT_LABEL[alert.kind]}`,
        detail: `${alert.message} · ${unit.location}`,
        href: `/rail?unit=${unit.id}`,
        actionLabel: 'Review',
      })
    }
  }

  // Shop: overdue arrivals, invoicing backlog, low stock
  for (const wo of data.workOrders) {
    if (wo.status === 'incoming' && wo.expectedArrival && new Date(wo.expectedArrival) < now) {
      items.push({
        id: `shop-late-${wo.id}`,
        app: 'shop',
        severity: 'high',
        title: `${wo.unitNumber} arrival overdue`,
        detail: `${wo.ref} expected ${formatMinutes(Math.round((now.getTime() - new Date(wo.expectedArrival).getTime()) / 60000))} ago`,
        href: `/shop/work-orders/${wo.id}`,
        actionLabel: 'Check in',
      })
    }
  }

  const toInvoice = data.workOrders.filter((w) => w.status === 'ready_to_invoice')
  if (toInvoice.length > 0) {
    items.push({
      id: 'shop-invoice-backlog',
      app: 'shop',
      severity: 'medium',
      title: `${toInvoice.length} work order${toInvoice.length > 1 ? 's' : ''} ready to invoice`,
      detail: toInvoice.map((w) => w.ref).join(', '),
      href: '/shop?status=ready_to_invoice',
      actionLabel: 'Open Shop',
    })
  }

  const lowStock = data.inventory.filter(isLowStock)
  if (lowStock.length > 0) {
    items.push({
      id: 'shop-low-stock',
      app: 'shop',
      severity: 'medium',
      title: `${lowStock.length} part${lowStock.length > 1 ? 's' : ''} at or below reorder point`,
      detail: lowStock.map((i) => i.name).join(', '),
      href: '/shop/inventory',
      actionLabel: 'Inventory',
    })
  }

  return items.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity])
}
