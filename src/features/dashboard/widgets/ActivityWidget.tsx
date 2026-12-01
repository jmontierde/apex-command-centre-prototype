import { Link } from 'react-router-dom'
import { APPS } from '@/app/apps'
import { Card, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/format'
import { useActivityFeed } from '@/services/operations'
import type { WidgetProps } from './types'

export function ActivityWidget({ now }: WidgetProps) {
  const feed = useActivityFeed(6)
  return (
    <Card className="flex h-full min-h-0 flex-1 flex-col">
      <CardHeader title="Recent activity" subtitle="Across all applications" action={<Link to="/activity" className="text-xs text-ink-muted hover:text-ink">View all →</Link>} />
      <ul className="flex-1 divide-y divide-line">
        {feed.map((f) => {
          const a = APPS[f.app]
          return (
            <li key={`${f.subject}-${f.id}`}>
              <Link to={f.href} className="flex gap-3 px-4 py-2.5 hover:bg-surface-2 sm:px-5">
                <a.icon className={cn('mt-0.5 size-4 shrink-0', a.accent.text)} aria-hidden />
                <div className="min-w-0">
                  <p className="truncate text-sm">
                    <span className="font-medium">{f.subject}</span> {f.message}
                  </p>
                  <p className="text-xs text-ink-faint">
                    {f.actor} · {formatRelative(f.at, now)}
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
