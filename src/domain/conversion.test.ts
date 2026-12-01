import { describe, expect, it } from 'vitest'
import { providers } from '@/data/seed'
import { NOW, makeIncident } from '@/test/factories'
import { ConversionError, convertIncidentToWorkOrder } from './conversion'

const base = { provider: providers[0]!, workOrderId: 'wo_new', workOrderRef: 'WO-2400', now: NOW.toISOString(), actor: 'Priya Shah' }

describe('convertIncidentToWorkOrder', () => {
  it('creates an incoming OTR work order linked to the incident', () => {
    const incident = makeIncident({ status: 'on_scene', issueType: 'brakes', priority: 'critical', providerId: providers[0]!.id })
    const { workOrder, incident: updated } = convertIncidentToWorkOrder({ ...base, incident })

    expect(workOrder).toMatchObject({
      id: 'wo_new',
      ref: 'WO-2400',
      status: 'incoming',
      source: 'otr',
      sourceIncidentId: incident.id,
      unitNumber: incident.unitNumber,
      customer: incident.customer,
      priority: 'critical',
      estimateHours: 3,
    })
    expect(workOrder.complaint).toContain('Brakes')
    expect(workOrder.timeline[0]?.message).toContain(incident.ref)
    expect(workOrder.timeline[0]?.message).toContain(providers[0]!.name)
    // critical -> 90 minute tow-in estimate
    expect(new Date(workOrder.expectedArrival!).getTime() - NOW.getTime()).toBe(90 * 60000)

    expect(updated.status).toBe('transferred_to_shop')
    expect(updated.workOrderId).toBe('wo_new')
    expect(updated.closedAt).toBe(base.now)
    expect(updated.timeline.at(-1)?.message).toContain('WO-2400')
  })

  it('refuses to convert twice', () => {
    const incident = makeIncident({ status: 'on_scene', workOrderId: 'wo_old' })
    expect(() => convertIncidentToWorkOrder({ ...base, incident })).toThrow(/already been converted/)
  })

  it('refuses to convert an incident that has not been dispatched', () => {
    expect(() => convertIncidentToWorkOrder({ ...base, incident: makeIncident({ status: 'reported' }) })).toThrow(ConversionError)
  })

  it('does not mutate the input incident', () => {
    const incident = makeIncident({ status: 'dispatched' })
    const snapshot = structuredClone(incident)
    convertIncidentToWorkOrder({ ...base, incident })
    expect(incident).toEqual(snapshot)
  })
})
