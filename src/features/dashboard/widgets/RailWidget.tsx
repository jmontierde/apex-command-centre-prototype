import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader } from '@/components/ui/card'
import { Sparkline } from '@/components/ui/Sparkline'
import { openRailAlerts } from '@/domain/rail'
import { useRailUnits } from '@/services/operations'
import type { WidgetProps } from './types'

export function RailWidget({ now }: WidgetProps) {
  const units = useRailUnits()
  const ranked = [...units].sort((a, b) => openRailAlerts(b, now).length - openRailAlerts(a, now).length).slice(0, 5)
  return (
    <Card className="flex h-full min-h-0 flex-1 flex-col">
      <CardHeader title="Rail reefer health" subtitle={`${units.length} monitored units · simulated telemetry`} action={<Link to="/rail" className="text-xs text-ink-muted hover:text-ink">Open Rail →</Link>} />
      <ul className="flex-1 divide-y divide-line">
        {ranked.map((u) => {
          const alerts = openRailAlerts(u, now)
          return (
            <li key={u.id}>
              <Link to={`/rail?unit=${u.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{u.unitNumber}</p>
                  <p className="truncate text-xs text-ink-muted">{u.commodity}</p>
                </div>
                <Sparkline values={u.history.map((h) => h.returnAirC)} band={[u.setpointC - u.toleranceC, u.setpointC + u.toleranceC]} className="hidden h-7 w-20 text-app-rail sm:block" label={`${u.unitNumber} trend`} />
                <span className="w-16 text-right text-sm tabular-nums">{u.lastReading.returnAirC.toFixed(1)}°C</span>
                {alerts.length ? <Badge tone={alerts.some((a) => a.severity === 'critical') ? 'red' : 'amber'}>{alerts.length}</Badge> : <Badge tone="green">OK</Badge>}
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
