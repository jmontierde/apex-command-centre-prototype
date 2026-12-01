import { describe, expect, it } from 'vitest'
import { createSeedData } from '@/data/seed'
import { NOW } from '@/test/factories'
import { DEFAULT_QUEUE_QUERY, queryIncidents } from './queue'

const { incidents } = createSeedData(NOW)

describe('queryIncidents', () => {
  it('shows only active incidents by default, most urgent (breached SLA) first', () => {
    const result = queryIncidents(incidents, DEFAULT_QUEUE_QUERY, NOW)
    expect(result.every((i) => ['reported', 'dispatched', 'en_route', 'on_scene'].includes(i.status))).toBe(true)
    expect(result[0]?.ref).toBe('OTR-1041') // critical, 7 min past SLA
  })

  it('filters by status, priority and free text', () => {
    expect(queryIncidents(incidents, { ...DEFAULT_QUEUE_QUERY, status: 'resolved' }, NOW).map((i) => i.ref)).toEqual(['OTR-1035'])
    expect(queryIncidents(incidents, { ...DEFAULT_QUEUE_QUERY, status: 'all', priority: 'high' }, NOW)).toHaveLength(3)
    expect(queryIncidents(incidents, { ...DEFAULT_QUEUE_QUERY, status: 'all', search: 'hamilton' }, NOW).map((i) => i.ref)).toEqual(['OTR-1039'])
  })

  it('sorts newest first', () => {
    const result = queryIncidents(incidents, { ...DEFAULT_QUEUE_QUERY, status: 'all', sort: 'newest' }, NOW)
    expect(result[0]?.ref).toBe('OTR-1042')
  })
})
