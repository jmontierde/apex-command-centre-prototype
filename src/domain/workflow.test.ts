import { describe, expect, it } from 'vitest'
import { iso, makeIncident } from '@/test/factories'
import { providers, technicians } from '@/data/seed'
import type { WorkOrder } from './shop'
import { addIncidentNote, assignTechnician, changeIncidentStatus, changeWorkOrderStatus, createIncident, WorkflowError } from './workflow'

const ctx = { now: iso(0), actor: 'Priya Shah' }

describe('createIncident', () => {
  it('normalises the draft and starts in "reported" with a created entry', () => {
    const inc = createIncident(
      { unitNumber: ' tr-77 ', customer: ' Acme ', driverName: 'Jo', driverPhone: '4165550100', location: 'Hwy 7', issueType: 'brakes', description: 'Brakes grinding badly', priority: 'high' },
      { id: 'inc_x', ref: 'OTR-9' },
      ctx,
    )
    expect(inc.unitNumber).toBe('TR-77')
    expect(inc.customer).toBe('Acme')
    expect(inc.status).toBe('reported')
    expect(inc.timeline).toHaveLength(1)
    expect(inc.timeline[0]?.kind).toBe('created')
  })
})

describe('changeIncidentStatus', () => {
  it('requires a provider to dispatch, then records provider + dispatch time', () => {
    const inc = makeIncident()
    expect(() => changeIncidentStatus(inc, 'dispatched', ctx)).toThrow(WorkflowError)

    const next = changeIncidentStatus(inc, 'dispatched', { ...ctx, provider: providers[0] })
    expect(next.status).toBe('dispatched')
    expect(next.providerId).toBe(providers[0]!.id)
    expect(next.dispatchedAt).toBe(ctx.now)
    expect(next.timeline.at(-1)?.message).toContain(providers[0]!.name)
    // original is not mutated
    expect(inc.status).toBe('reported')
    expect(inc.timeline).toHaveLength(1)
  })

  it('rejects invalid transitions with a readable message', () => {
    expect(() => changeIncidentStatus(makeIncident(), 'resolved', ctx)).toThrow(/Cannot move OTR-2000/)
  })

  it('sets closedAt when resolving or cancelling and appends optional note', () => {
    const next = changeIncidentStatus(makeIncident(), 'cancelled', { ...ctx, note: 'Driver fixed it.' })
    expect(next.closedAt).toBe(ctx.now)
    expect(next.timeline.at(-1)?.message).toMatch(/Cancelled\. Driver fixed it\./)
  })
})

describe('addIncidentNote', () => {
  it('rejects empty notes', () => {
    expect(() => addIncidentNote(makeIncident(), '   ', ctx)).toThrow(WorkflowError)
  })
})

describe('work order workflow', () => {
  const wo: WorkOrder = {
    id: 'wo_1', ref: 'WO-1', unitNumber: 'TR-1', customer: 'C', complaint: 'x', priority: 'low', status: 'checked_in',
    source: 'walk_in', sourceIncidentId: null, technicianId: null, bay: null, estimateHours: 1, expectedArrival: null,
    createdAt: iso(60), timeline: [],
  }

  it('cannot start work without a technician', () => {
    expect(() => changeWorkOrderStatus(wo, 'in_progress', ctx)).toThrow(/technician/)
    const assigned = assignTechnician(wo, technicians[0]!, { ...ctx, bay: 'Bay 3' })
    expect(assigned.bay).toBe('Bay 3')
    expect(changeWorkOrderStatus(assigned, 'in_progress', ctx).status).toBe('in_progress')
  })

  it('cannot jump straight to invoiced', () => {
    expect(() => changeWorkOrderStatus(wo, 'invoiced', ctx)).toThrow(WorkflowError)
  })
})
