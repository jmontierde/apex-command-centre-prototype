import { useState } from 'react'
import { Link } from 'react-router-dom'
import { APPS } from '@/app/apps'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Pagination'
import { controlClass } from '@/components/ui/controlClass'
import type { AppId } from '@/domain/common'
import { usePagination } from '@/hooks/usePagination'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatDateTime, formatRelative } from '@/lib/format'
import { useActivityFeed } from '@/services/operations'

export function ActivityPage() {
  const feed = useActivityFeed()
  const now = useNow()
  const [app, setApp] = useState<AppId | 'all'>('all')
  const rows = feed.filter((f) => app === 'all' || f.app === app)
  const page = usePagination(rows, undefined, app)

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Activity</h1>
          <p className="text-sm text-ink-muted">One audit trail across every Apex application.</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          App
          <select value={app} onChange={(e) => setApp(e.target.value as AppId | 'all')} className={cn(controlClass, 'w-40')}>
            <option value="all">All apps</option>
            <option value="otr">Apex OTR</option>
            <option value="shop">Apex Shop</option>
          </select>
        </label>
      </div>
      <Card>
        <ul className="divide-y divide-line">
          {page.items.map((f) => {
            const a = APPS[f.app]
            return (
              <li key={`${f.subject}-${f.id}`}>
                <Link to={f.href} className="flex gap-3 px-4 py-3 hover:bg-surface-2">
                  <span className={cn('mt-0.5 grid size-7 shrink-0 place-items-center rounded-md', a.accent.bg)}>
                    <a.icon className={cn('size-3.5', a.accent.text)} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{f.subject}</span> <span className="text-ink-muted">·</span> {f.message}
                    </p>
                    <p className="text-xs text-ink-faint">
                      {a.name} · {f.actor} · <time dateTime={f.at} title={formatDateTime(f.at)}>{formatRelative(f.at, now)}</time>
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
        <Pagination page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="activity" />
      </Card>
    </div>
  )
}
