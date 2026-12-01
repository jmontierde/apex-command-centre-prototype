import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_LIST } from '@/app/apps'
import type { AppId } from '@/domain/common'
import { getDispatchSla, isIncidentActive } from '@/domain/otr'
import { openRailAlerts } from '@/domain/rail'
import { isWorkOrderOpen } from '@/domain/shop'
import { cn } from '@/lib/cn'
import { useOperationsData } from '@/services/operations'
import type { WidgetProps } from './types'

type Health = 'good' | 'warn' | 'bad' | 'idle'
const DOT: Record<Health, string> = { good: 'bg-emerald-400', warn: 'bg-amber-400', bad: 'bg-red-400', idle: 'bg-ink-faint' }

/** Entry point to each application, with a live one-line status. */
export function AppLaunchers({ now }: WidgetProps) {
  const data = useOperationsData()

  const activeIncidents = data.incidents.filter(isIncidentActive)
  const breached = activeIncidents.filter((i) => getDispatchSla(i, now).state === 'breached').length
  const railAttention = data.railUnits.filter((u) => openRailAlerts(u, now).length > 0).length
  const openWo = data.workOrders.filter(isWorkOrderOpen)
  const toInvoice = openWo.filter((w) => w.status === 'ready_to_invoice').length

  const status: Record<AppId, { text: string; health: Health }> = {
    shop: { text: `${openWo.length} open jobs · ${toInvoice} to invoice`, health: 'good' },
    rail: { text: railAttention ? `${railAttention} units need attention` : 'All units healthy', health: railAttention ? 'warn' : 'good' },
    otr: { text: `${activeIncidents.length} active calls${breached ? ` · ${breached} past SLA` : ''}`, health: breached ? 'bad' : 'good' },
    ai: { text: 'Assistant ready (simulated)', health: 'idle' },
  }

  return (
    <section aria-label="Applications" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {APP_LIST.map((app) => {
        const s = status[app.id]
        return (
          <Link key={app.id} to={app.basePath} className="group relative overflow-hidden rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-surface-2">
            <span aria-hidden className={cn('absolute inset-x-0 top-0 h-0.5', app.accent.bar)} />
            <div className="flex items-start gap-3">
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg', app.accent.bg)}>
                <app.icon className={cn('size-5', app.accent.text)} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{app.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-muted">
                  <span aria-hidden className={cn('size-2 rounded-full', DOT[s.health])} />
                  {s.text}
                </p>
              </div>
              <ChevronRight className="size-4 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
            </div>
            <p className="mt-3 line-clamp-1 text-xs text-ink-faint">{app.tagline}</p>
          </Link>
        )
      })}
    </section>
  )
}
