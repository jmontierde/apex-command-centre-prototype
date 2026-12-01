import type { Incident } from '@/domain/otr'

export const NOW = new Date('2026-12-01T12:00:00.000Z')
export const iso = (minutesAgo: number) => new Date(NOW.getTime() - minutesAgo * 60000).toISOString()

export function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: 'inc_test',
    ref: 'OTR-2000',
    unitNumber: 'TR-900',
    customer: 'Test Carrier Ltd',
    driverName: 'Test Driver',
    driverPhone: '(416) 555-0100',
    location: 'Hwy 401 EB, Kingston ON',
    issueType: 'tire',
    description: 'Flat tire on rear axle',
    priority: 'high',
    status: 'reported',
    providerId: null,
    reportedAt: iso(10),
    dispatchedAt: null,
    closedAt: null,
    workOrderId: null,
    timeline: [{ id: 'inc_test-t0', at: iso(10), kind: 'created', actor: 'Tester', message: 'Created' }],
    ...overrides,
  }
}
