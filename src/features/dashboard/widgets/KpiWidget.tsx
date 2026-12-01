import { Stat } from '@/components/ui/Stat'
import { getDispatchSla, isIncidentActive } from '@/domain/otr'
import { openRailAlerts } from '@/domain/rail'
import { isWorkOrderOpen } from '@/domain/shop'
import { useOperationsData } from '@/services/operations'
import type { WidgetProps } from './types'

export function KpiWidget({ now }: WidgetProps) {
  const data = useOperationsData()
  const active = data.incidents.filter(isIncidentActive)
  const breached = active.filter((i) => getDispatchSla(i, now).state === 'breached').length
  const open = data.workOrders.filter(isWorkOrderOpen)
  const railAlerts = data.railUnits.reduce((n, u) => n + openRailAlerts(u, now).length, 0)
  const ready = open.filter((w) => w.status === 'ready_to_invoice').length

  return (
    <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 md:grid-cols-5">
      <Stat label="Active roadside" value={active.length} to="/otr" />
      <Stat label="Past dispatch SLA" value={breached} tone={breached ? 'danger' : 'good'} to="/otr" />
      <Stat label="Open work orders" value={open.length} to="/shop" />
      <Stat label="Ready to invoice" value={ready} tone={ready ? 'good' : 'default'} to="/shop?status=ready_to_invoice" />
      <Stat label="Rail alerts" value={railAlerts} tone={railAlerts ? 'warn' : 'good'} to="/rail" />
    </section>
  )
}
