import { describe, expect, it } from 'vitest'
import { createSeedData } from '@/data/seed'
import { NOW } from '@/test/factories'
import { deriveAttentionItems } from './attention'
import { deriveActivityFeed } from './activity'
import { buildSearchIndex, searchItems } from './search'

const data = createSeedData(NOW)

describe('deriveAttentionItems', () => {
  const items = deriveAttentionItems(data, NOW)

  it('surfaces OTR SLA, Rail and Shop items in one feed', () => {
    expect(new Set(items.map((i) => i.app))).toEqual(new Set(['otr', 'rail', 'shop']))
  })

  it('orders critical items first', () => {
    const ranks = items.map((i) => ({ critical: 0, high: 1, medium: 2 })[i.severity])
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
    expect(items[0]?.severity).toBe('critical')
  })

  it('flags the breached critical brake incident (OTR-1041)', () => {
    const otr = items.find((i) => i.id === 'otr-sla-inc_1041')
    expect(otr?.severity).toBe('critical')
    expect(otr?.href).toBe('/otr/incidents/inc_1041')
  })

  it('drops an incident once it is dispatched', () => {
    const dispatched = {
      ...data,
      incidents: data.incidents.map((i) => (i.id === 'inc_1041' ? { ...i, status: 'dispatched' as const, dispatchedAt: NOW.toISOString() } : i)),
    }
    expect(deriveAttentionItems(dispatched, NOW).some((i) => i.id === 'otr-sla-inc_1041')).toBe(false)
  })
})

describe('deriveActivityFeed', () => {
  it('merges incident and work order timelines newest first', () => {
    const feed = deriveActivityFeed(data, 10)
    expect(feed).toHaveLength(10)
    const times = feed.map((f) => f.at)
    expect(times).toEqual([...times].sort().reverse())
  })
})

describe('search', () => {
  const index = buildSearchIndex(data)

  it('finds entities across apps by unit number', () => {
    const results = searchItems(index, 'rf-118')
    expect(results.map((r) => r.group)).toEqual(expect.arrayContaining(['OTR incidents', 'Shop work orders']))
  })

  it('requires every token to match', () => {
    expect(searchItems(index, 'brakes cambridge').map((r) => r.id)).toContain('inc-inc_1041')
    expect(searchItems(index, 'brakes zzzz')).toHaveLength(0)
  })

  it('returns navigation and actions for an empty query', () => {
    expect(searchItems(index, '').every((r) => r.group === 'Navigation' || r.group === 'Actions')).toBe(true)
  })
})
