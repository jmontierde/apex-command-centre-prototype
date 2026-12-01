import type { ReactNode } from 'react'
import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/cn'

export type Tone = 'neutral' | 'red' | 'amber' | 'green' | 'blue' | 'violet' | 'teal' | 'orange'

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-ink-muted ring-line-strong',
  red: 'bg-red-500/12 text-red-300 ring-red-500/30',
  amber: 'bg-amber-500/12 text-amber-300 ring-amber-500/30',
  green: 'bg-emerald-500/12 text-emerald-300 ring-emerald-500/30',
  blue: 'bg-blue-500/12 text-blue-300 ring-blue-500/30',
  violet: 'bg-purple-500/12 text-purple-300 ring-purple-500/30',
  teal: 'bg-teal-500/12 text-teal-300 ring-teal-500/30',
  orange: 'bg-orange-500/12 text-orange-300 ring-orange-500/30',
}

export function Badge({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset', tones[tone], className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/** Marks anything that is mock / simulated, as required by the brief. */
export function SimulatedBadge({ label = 'Simulated' }: { label?: string }) {
  return (
    <span
      title="This data or integration is simulated for the prototype"
      className="inline-flex items-center gap-1 rounded-md border border-dashed border-amber-500/40 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-300/90"
    >
      <FlaskConical aria-hidden className="size-3" />
      {label}
    </span>
  )
}
