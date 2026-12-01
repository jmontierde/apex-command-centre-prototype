import { Check } from 'lucide-react'
import { INCIDENT_STATUS_LABEL, type IncidentStatus } from '@/domain/otr'
import { cn } from '@/lib/cn'

const FLOW: IncidentStatus[] = ['reported', 'dispatched', 'en_route', 'on_scene']

export function IncidentStatusStepper({ status }: { status: IncidentStatus }) {
  const terminal = !FLOW.includes(status)
  const currentIndex = terminal ? FLOW.length : FLOW.indexOf(status)
  const finalLabel =
    status === 'transferred_to_shop' || status === 'resolved' || status === 'cancelled' ? INCIDENT_STATUS_LABEL[status] : 'Closed'
  const steps = [...FLOW.map((s) => INCIDENT_STATUS_LABEL[s]), finalLabel]

  return (
    <ol className="flex flex-wrap items-center gap-y-2" aria-label="Incident progress">
      {steps.map((label, i) => {
        const done = i < currentIndex || (terminal && i === steps.length - 1)
        const current = i === currentIndex && !terminal
        const cancelled = status === 'cancelled' && i === steps.length - 1
        return (
          <li key={label} className="flex items-center" aria-current={current ? 'step' : undefined}>
            <span
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                cancelled ? 'bg-surface-3 text-ink-muted' : done ? 'bg-emerald-500/15 text-emerald-300' : current ? 'bg-app-otr/15 text-orange-200 ring-1 ring-app-otr/50' : 'bg-surface-2 text-ink-faint',
              )}
            >
              {done && !cancelled && <Check className="size-3" aria-hidden />}
              {label}
            </span>
            {i < steps.length - 1 && <span aria-hidden className={cn('mx-1 h-px w-4 sm:w-6', i < currentIndex ? 'bg-emerald-500/50' : 'bg-line-strong')} />}
          </li>
        )
      })}
    </ol>
  )
}
