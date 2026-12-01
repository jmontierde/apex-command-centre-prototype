import { describe, expect, it } from 'vitest'
import { NOW, iso, makeIncident } from '@/test/factories'
import {
  EMPTY_INCIDENT_DRAFT,
  canConvertToWorkOrder,
  canTransition,
  getDispatchSla,
  isDraftValid,
  validateIncidentDraft,
  type IncidentDraft,
} from './otr'

const validDraft: IncidentDraft = {
  unitNumber: 'tr-204',
  customer: 'Northern Lights Freight',
  driverName: 'Sofia Ramos',
  driverPhone: '519-555-0171',
  location: 'Hwy 403 WB, Hamilton ON',
  issueType: 'tire',
  description: 'Blown outer tire on rear axle',
  priority: 'medium',
}

describe('validateIncidentDraft', () => {
  it('accepts a complete draft (unit number is case-insensitive)', () => {
    expect(validateIncidentDraft(validDraft)).toEqual({})
    expect(isDraftValid(validateIncidentDraft(validDraft))).toBe(true)
  })

  it('flags every required field on an empty draft', () => {
    const errors = validateIncidentDraft(EMPTY_INCIDENT_DRAFT)
    expect(Object.keys(errors).sort()).toEqual(
      ['customer', 'description', 'driverName', 'driverPhone', 'issueType', 'location', 'unitNumber'].sort(),
    )
  })

  it('rejects malformed unit numbers and short phone numbers', () => {
    const errors = validateIncidentDraft({ ...validDraft, unitNumber: '204', driverPhone: '555-01' })
    expect(errors.unitNumber).toMatch(/format/)
    expect(errors.driverPhone).toMatch(/10-digit/)
  })
})

describe('incident status transitions', () => {
  it('follows the dispatch lifecycle in order', () => {
    expect(canTransition('reported', 'dispatched')).toBe(true)
    expect(canTransition('dispatched', 'en_route')).toBe(true)
    expect(canTransition('en_route', 'on_scene')).toBe(true)
    expect(canTransition('on_scene', 'resolved')).toBe(true)
  })

  it('does not allow skipping steps or reopening closed incidents', () => {
    expect(canTransition('reported', 'on_scene')).toBe(false)
    expect(canTransition('resolved', 'reported')).toBe(false)
    expect(canTransition('cancelled', 'dispatched')).toBe(false)
  })

  it('never allows manual transition to transferred_to_shop (conversion only)', () => {
    expect(canTransition('on_scene', 'transferred_to_shop')).toBe(false)
  })
})

describe('canConvertToWorkOrder', () => {
  it('requires a dispatched/active incident that has not been converted', () => {
    expect(canConvertToWorkOrder(makeIncident({ status: 'reported' }))).toBe(false)
    expect(canConvertToWorkOrder(makeIncident({ status: 'on_scene' }))).toBe(true)
    expect(canConvertToWorkOrder(makeIncident({ status: 'on_scene', workOrderId: 'wo_1' }))).toBe(false)
    expect(canConvertToWorkOrder(makeIncident({ status: 'resolved' }))).toBe(false)
  })
})

describe('getDispatchSla', () => {
  it('is ok early, warning in the last 25%, breached after target', () => {
    // high priority = 30 minute target
    expect(getDispatchSla(makeIncident({ reportedAt: iso(5) }), NOW).state).toBe('ok')
    expect(getDispatchSla(makeIncident({ reportedAt: iso(25) }), NOW).state).toBe('warning')
    const breached = getDispatchSla(makeIncident({ reportedAt: iso(45) }), NOW)
    expect(breached.state).toBe('breached')
    expect(breached.minutesRemaining).toBe(-15)
  })

  it('reports met / missed once dispatched', () => {
    expect(getDispatchSla(makeIncident({ reportedAt: iso(60), dispatchedAt: iso(40) }), NOW).state).toBe('met')
    expect(getDispatchSla(makeIncident({ reportedAt: iso(90), dispatchedAt: iso(10) }), NOW).state).toBe('missed')
  })
})
