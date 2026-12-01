import { CheckCircle2, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APPS } from '@/app/apps'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { ListSkeleton } from '@/components/ui/skeleton'
import type { AttentionSeverity } from '@/domain/attention'
import { useInteractionPending } from '@/hooks/useInteractionPending'
import { usePagination } from '@/hooks/usePagination'
import { cn } from '@/lib/cn'
import { useAttentionItems } from '@/services/operations'
import type { WidgetProps } from './types'

const TONE = { critical: 'red', high: 'orange', medium: 'amber' } as const
const LABEL: Record<AttentionSeverity, string> = { critical: 'Critical', high: 'High', medium: 'Medium' }

/** Improvement #2: one prioritised, cross-app queue of things needing action. */
export function AttentionWidget({ now }: WidgetProps) {
  const items = useAttentionItems(now)
  const page = usePagination(items)
  const pending = useInteractionPending(String(page.page))
  const critical = items.filter((i) => i.severity === 'critical').length
  return (
    <Card className="flex h-full min-h-0 flex-1 flex-col">
      <CardHeader
        title="Needs your attention"
        subtitle={items.length ? `${items.length} items across Shop, Rail and OTR${critical ? ` · ${critical} critical` : ''}` : 'Live from every application'}
        action={
          <Link to="/activity" className="text-xs text-ink-muted hover:text-ink">
            Activity →
          </Link>
        }
      />
      {pending ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState icon={<CheckCircle2 className="size-8 text-emerald-400" />} title="All clear" description="Nothing needs action right now." />
      ) : (
        <ul className="flex-1 divide-y divide-line">
          {page.items.map((item) => {
            const app = APPS[item.app]
            return (
              <li key={item.id}>
                <Link to={item.href} className="group flex items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
                  <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', app.accent.bg)} title={app.name}>
                    <app.icon className={cn('size-4', app.accent.text)} aria-hidden />
                    <span className="sr-only">{app.name}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="truncate text-xs text-ink-muted">{item.detail}</p>
                  </div>
                  <Badge tone={TONE[item.severity]} className="hidden sm:inline-flex">
                    {LABEL[item.severity]}
                  </Badge>
                  <span className="hidden whitespace-nowrap text-xs text-ink-muted group-hover:text-ink md:inline">{item.actionLabel}</span>
                  <ChevronRight className="size-4 shrink-0 text-ink-faint" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      <Pagination page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="attention items" />
    </Card>
  )
}
