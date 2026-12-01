import { ArrowRightLeft, CircleDot, FilePlus2, Link2, MessageSquare, UserCheck, AlertTriangle, type LucideIcon } from 'lucide-react'
import type { TimelineEntry, TimelineKind } from '@/domain/common'
import { formatDateTime, formatRelative } from '@/lib/format'

const ICON: Record<TimelineKind, LucideIcon> = {
  created: FilePlus2,
  status: ArrowRightLeft,
  note: MessageSquare,
  assignment: UserCheck,
  link: Link2,
  alert: AlertTriangle,
}

/** Vertical audit trail, newest first. */
export function Timeline({ entries, now }: { entries: TimelineEntry[]; now: Date }) {
  const ordered = [...entries].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <ol className="relative flex flex-col gap-4" aria-label="Activity timeline">
      {ordered.map((e, i) => {
        const Icon = ICON[e.kind] ?? CircleDot
        return (
          <li key={e.id} className="relative flex gap-3">
            {i < ordered.length - 1 && <span aria-hidden className="absolute left-[13px] top-7 h-[calc(100%-4px)] w-px bg-line" />}
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line-strong bg-surface-2">
              <Icon className="size-3.5 text-ink-muted" aria-hidden />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm text-ink">{e.message}</p>
              <p className="mt-0.5 text-xs text-ink-faint">
                {e.actor} · <time dateTime={e.at} title={formatDateTime(e.at)}>{formatRelative(e.at, now)}</time>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
