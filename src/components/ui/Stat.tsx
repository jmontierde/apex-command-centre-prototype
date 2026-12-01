import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

interface StatProps {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'default' | 'warn' | 'danger' | 'good'
  to?: string
}

const toneClass = { default: 'text-ink', warn: 'text-amber-300', danger: 'text-red-300', good: 'text-emerald-300' }

export function Stat({ label, value, hint, tone = 'default', to }: StatProps) {
  const body = (
    <>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      <p className={cn('mt-1 text-2xl font-semibold tabular-nums', toneClass[tone])}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
    </>
  )
  const cls = 'block rounded-xl border border-line bg-surface px-4 py-3'
  return to ? (
    <Link to={to} className={cn(cls, 'transition-colors hover:border-line-strong hover:bg-surface-2')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
