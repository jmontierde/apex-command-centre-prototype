import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BatteryMedium, CheckCheck, Fuel, Pause, Play, RefreshCw, Thermometer, X } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { Badge, SimulatedBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Pagination } from '@/components/ui/Pagination'
import { CardSkeleton } from '@/components/ui/skeleton'
import { Sparkline } from '@/components/ui/Sparkline'
import { Stat } from '@/components/ui/Stat'
import { RAIL_ALERT_LABEL, evaluateRailUnit, openRailAlerts, type RailUnit } from '@/domain/rail'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { PAGE_SIZE, usePagination } from '@/hooks/usePagination'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/format'
import { useCommands, useRailUnits } from '@/services/operations'

const LIVE_INTERVAL_MS = 5000

export function RailHomePage() {
  const units = useRailUnits()
  const now = useNow(10_000)
  const commands = useCommands()
  const [params, setParams] = useSearchParams()
  const [live, setLive] = useState(false)
  const selectedId = params.get('unit')
  const selected = units.find((u) => u.id === selectedId)
  const page = usePagination(units)
  const pending = useInteractionPending(String(page.page))

  // SIMULATED telemetry feed: when "live" is on, nudge readings every few seconds.
  const { simulateTelemetryTick } = commands
  useEffect(() => {
    if (!live) return
    const t = setInterval(simulateTelemetryTick, LIVE_INTERVAL_MS)
    return () => clearInterval(t)
  }, [live, simulateTelemetryTick])

  const withAlerts = units.filter((u) => openRailAlerts(u, now).length > 0)
  const excursions = units.filter((u) => evaluateRailUnit(u, now).some((a) => a.kind === 'temp_excursion'))
  const lowFuel = units.filter((u) => evaluateRailUnit(u, now).some((a) => a.kind === 'low_fuel'))

  const select = (id: string | null) => {
    const p = new URLSearchParams(params)
    if (id) p.set('unit', id)
    else p.delete('unit')
    setParams(p, { replace: true })
  }

  return (
    <>
      <PageTitle
        title="Rail reefer fleet monitor"
        description="Return-air temperature, fuel and battery for every monitored rail reefer."
        actions={
          <>
            <SimulatedBadge label="Simulated telemetry" />
            <Button size="sm" onClick={commands.simulateTelemetryTick} icon={<RefreshCw className="size-4" aria-hidden />}>
              Poll now
            </Button>
            <Button size="sm" variant={live ? 'primary' : 'secondary'} onClick={() => setLive((l) => !l)} aria-pressed={live} icon={live ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}>
              {live ? 'Live feed on' : 'Start live feed'}
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Monitored units" value={units.length} />
        <Stat label="Need attention" value={withAlerts.length} tone={withAlerts.length ? 'warn' : 'good'} hint="Unacknowledged alerts" />
        <Stat label="Temp excursions" value={excursions.length} tone={excursions.length ? 'danger' : 'good'} />
        <Stat label="Low fuel" value={lowFuel.length} tone={lowFuel.length ? 'warn' : 'good'} hint="≤ 25% remaining" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {pending ? (
          <CardSkeleton count={PAGE_SIZE} className={cn('content-start', selected ? 'xl:col-span-2' : 'xl:col-span-3')} />
        ) : (
        <div className={cn('grid content-start gap-3 sm:grid-cols-2', selected ? 'xl:col-span-2' : 'xl:col-span-3 xl:grid-cols-3')}>
          {page.items.map((u) => (
            <UnitCard key={u.id} unit={u} now={now} selected={u.id === selectedId} onSelect={() => select(u.id)} />
          ))}
        </div>
        )}
        {selected && <UnitDetail unit={selected} now={now} onClose={() => select(null)} onAcknowledge={commands.acknowledgeRailAlert} />}
      </div>
      <Pagination className="mt-4 rounded-xl border border-line bg-surface" page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="rail units" />
    </>
  )
}

function UnitCard({ unit, now, selected, onSelect }: { unit: RailUnit; now: Date; selected: boolean; onSelect(): void }) {
  const alerts = evaluateRailUnit(unit, now)
  const open = openRailAlerts(unit, now)
  const critical = open.some((a) => a.severity === 'critical')
  const r = unit.lastReading
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-surface p-4 text-left transition-colors hover:border-line-strong',
        selected ? 'border-app-rail ring-1 ring-app-rail/50' : critical ? 'border-red-500/50' : open.length ? 'border-amber-500/40' : 'border-line',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium">{unit.unitNumber}</p>
          <p className="text-xs text-ink-muted">
            {unit.commodity} · {unit.railroad}
          </p>
        </div>
        {open.length > 0 ? <Badge tone={critical ? 'red' : 'amber'}>{open.length} alert{open.length > 1 ? 's' : ''}</Badge> : alerts.length > 0 ? <Badge tone="neutral">Acknowledged</Badge> : <Badge tone="green">Healthy</Badge>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className={cn('text-2xl font-semibold tabular-nums', alerts.some((a) => a.kind === 'temp_excursion') ? 'text-red-300' : 'text-ink')}>{r.returnAirC.toFixed(1)}°C</p>
          <p className="text-xs text-ink-faint">setpoint {unit.setpointC}°C ±{unit.toleranceC}</p>
        </div>
        <Sparkline values={unit.history.map((h) => h.returnAirC)} band={[unit.setpointC - unit.toleranceC, unit.setpointC + unit.toleranceC]} className="h-9 w-28 text-app-rail" label={`${unit.unitNumber} temperature trend`} />
      </div>
      <div className="flex items-center gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1">
          <Fuel className="size-3.5" aria-hidden /> {Math.round(r.fuelPct)}%
        </span>
        <span className="inline-flex items-center gap-1">
          <BatteryMedium className="size-3.5" aria-hidden /> {r.batteryV.toFixed(1)} V
        </span>
        <span className="ml-auto">{formatRelative(r.at, now)}</span>
      </div>
    </button>
  )
}

function UnitDetail({ unit, now, onClose, onAcknowledge }: { unit: RailUnit; now: Date; onClose(): void; onAcknowledge(unitId: string, kind: RailUnit['acknowledgedAlerts'][number]): void }) {
  const alerts = evaluateRailUnit(unit, now)
  const r = unit.lastReading
  return (
    <Card className="h-fit xl:sticky xl:top-20">
      <CardHeader
        title={`${unit.unitNumber} · ${unit.railcar}`}
        subtitle={unit.location}
        action={
          <button type="button" onClick={onClose} className="rounded-md p-1 text-ink-muted hover:bg-surface-2" aria-label="Close unit details">
            <X className="size-4" />
          </button>
        }
      />
      <CardBody className="flex flex-col gap-4">
        <dl className="grid grid-cols-3 gap-3 text-center">
          <Metric icon={<Thermometer className="size-4" />} label="Return air" value={`${r.returnAirC.toFixed(1)}°C`} />
          <Metric icon={<Fuel className="size-4" />} label="Fuel" value={`${Math.round(r.fuelPct)}%`} />
          <Metric icon={<BatteryMedium className="size-4" />} label="Battery" value={`${r.batteryV.toFixed(1)} V`} />
        </dl>
        <div>
          <p className="mb-1 text-xs text-ink-faint">Return air, last {unit.history.length} readings (green band = setpoint ± tolerance)</p>
          <Sparkline values={unit.history.map((h) => h.returnAirC)} band={[unit.setpointC - unit.toleranceC, unit.setpointC + unit.toleranceC]} className="h-20 w-full text-app-rail" label={`${unit.unitNumber} temperature history`} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Alerts</p>
          {alerts.length === 0 && <p className="text-sm text-ink-muted">All readings within thresholds.</p>}
          {alerts.map((a) => {
            const acked = unit.acknowledgedAlerts.includes(a.kind)
            return (
              <div key={a.kind} className={cn('flex items-start justify-between gap-3 rounded-lg border p-3', acked ? 'border-line opacity-70' : a.severity === 'critical' ? 'border-red-500/40 bg-red-500/5' : 'border-amber-500/30 bg-amber-500/5')}>
                <div>
                  <p className="text-sm font-medium">{RAIL_ALERT_LABEL[a.kind]}</p>
                  <p className="text-xs text-ink-muted">{a.message}</p>
                </div>
                {acked ? (
                  <span className="inline-flex items-center gap-1 text-xs text-ink-faint">
                    <CheckCheck className="size-3.5" aria-hidden /> Acknowledged
                  </span>
                ) : (
                  <Button size="sm" onClick={() => onAcknowledge(unit.id, a.kind)}>
                    Acknowledge
                  </Button>
                )}
              </div>
            )
          })}
        </div>
        <p className="text-xs text-ink-faint">
          {unit.commodity} · {unit.railroad} · last reading {formatRelative(r.at, now)}
        </p>
      </CardBody>
    </Card>
  )
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-2 px-2 py-3">
      <dt className="flex items-center justify-center gap-1 text-xs text-ink-faint">
        {icon} {label}
      </dt>
      <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
