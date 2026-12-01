import type { OperationsData } from './operations'
import { INCIDENT_STATUS_LABEL } from './otr'
import { WORK_ORDER_STATUS_LABEL } from './shop'

export type SearchGroup = 'Navigation' | 'Actions' | 'OTR incidents' | 'Shop work orders' | 'Rail units'

export interface SearchItem {
  id: string
  group: SearchGroup
  title: string
  subtitle: string
  href: string
  /** Extra text matched against but not displayed. */
  keywords: string
}

const STATIC_ITEMS: SearchItem[] = [
  { id: 'nav-home', group: 'Navigation', title: 'Command Centre', subtitle: 'Dashboard', href: '/', keywords: 'home overview dashboard' },
  { id: 'nav-shop', group: 'Navigation', title: 'Apex Shop', subtitle: 'Work orders, technicians, inventory', href: '/shop', keywords: 'shop work orders repair' },
  { id: 'nav-rail', group: 'Navigation', title: 'Apex Rail', subtitle: 'Rail reefer monitoring', href: '/rail', keywords: 'rail reefer temperature fuel battery' },
  { id: 'nav-otr', group: 'Navigation', title: 'Apex OTR', subtitle: 'Roadside breakdown queue', href: '/otr', keywords: 'otr roadside breakdown dispatch' },
  { id: 'nav-ai', group: 'Navigation', title: 'Apex AI', subtitle: 'Operations assistant', href: '/ai', keywords: 'ai assistant report briefing' },
  { id: 'nav-activity', group: 'Navigation', title: 'Activity', subtitle: 'Cross-app activity log', href: '/activity', keywords: 'activity log history audit' },
  { id: 'nav-settings', group: 'Navigation', title: 'Settings', subtitle: 'Role, dashboard, demo data', href: '/settings', keywords: 'settings preferences role reset' },
  { id: 'act-new-incident', group: 'Actions', title: 'Report roadside breakdown', subtitle: 'Create a new OTR incident', href: '/otr/incidents/new', keywords: 'new create incident breakdown call' },
  { id: 'act-inventory', group: 'Actions', title: 'Check parts inventory', subtitle: 'Apex Shop inventory', href: '/shop/inventory', keywords: 'parts stock inventory reorder' },
  { id: 'act-briefing', group: 'Actions', title: 'Ask Apex AI for a shift briefing', subtitle: 'Simulated assistant', href: '/ai?q=briefing', keywords: 'summary briefing report' },
]

/** Build the searchable index from live data. Pure and cheap (hundreds of rows). */
export function buildSearchIndex(data: OperationsData): SearchItem[] {
  return [
    ...STATIC_ITEMS,
    ...data.incidents.map((i) => ({
      id: `inc-${i.id}`,
      group: 'OTR incidents' as const,
      title: `${i.ref} · ${i.unitNumber}`,
      subtitle: `${INCIDENT_STATUS_LABEL[i.status]} · ${i.customer} · ${i.location}`,
      href: `/otr/incidents/${i.id}`,
      keywords: `${i.driverName} ${i.description} ${i.issueType}`,
    })),
    ...data.workOrders.map((w) => ({
      id: `wo-${w.id}`,
      group: 'Shop work orders' as const,
      title: `${w.ref} · ${w.unitNumber}`,
      subtitle: `${WORK_ORDER_STATUS_LABEL[w.status]} · ${w.customer}`,
      href: `/shop/work-orders/${w.id}`,
      keywords: w.complaint,
    })),
    ...data.railUnits.map((u) => ({
      id: `rail-${u.id}`,
      group: 'Rail units' as const,
      title: `${u.unitNumber} · ${u.railcar}`,
      subtitle: `${u.commodity} · ${u.location}`,
      href: `/rail?unit=${u.id}`,
      keywords: `${u.railroad}`,
    })),
  ]
}

/**
 * Token-based matching: every whitespace-separated token must appear in the
 * item. Title matches rank above subtitle/keyword matches.
 */
export function searchItems(index: readonly SearchItem[], query: string, limit = 12): SearchItem[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return index.filter((i) => i.group === 'Navigation' || i.group === 'Actions')

  const scored: { item: SearchItem; score: number }[] = []
  for (const item of index) {
    const title = item.title.toLowerCase()
    const haystack = `${title} ${item.subtitle.toLowerCase()} ${item.keywords.toLowerCase()}`
    if (!tokens.every((t) => haystack.includes(t))) continue
    const score = tokens.reduce(
      (s, t) => s + (title.startsWith(t) ? 3 : title.includes(t) ? 2 : 1),
      0,
    )
    scored.push({ item, score })
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item)
}
