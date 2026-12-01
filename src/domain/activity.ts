import type { AppId, TimelineEntry } from './common'
import type { OperationsData } from './operations'

export interface ActivityItem extends TimelineEntry {
  app: AppId
  subject: string
  href: string
}

/** Merge every entity's timeline into one cross-app feed, newest first. */
export function deriveActivityFeed(data: OperationsData, limit?: number): ActivityItem[] {
  const feed: ActivityItem[] = [
    ...data.incidents.flatMap((i) =>
      i.timeline.map((t) => ({ ...t, app: 'otr' as const, subject: i.ref, href: `/otr/incidents/${i.id}` })),
    ),
    ...data.workOrders.flatMap((w) =>
      w.timeline.map((t) => ({ ...t, app: 'shop' as const, subject: w.ref, href: `/shop/work-orders/${w.id}` })),
    ),
  ]
  feed.sort((a, b) => b.at.localeCompare(a.at))
  return limit ? feed.slice(0, limit) : feed
}
