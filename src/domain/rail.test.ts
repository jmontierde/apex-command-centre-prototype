import { describe, expect, it } from 'vitest'
import { NOW, iso } from '@/test/factories'
import { evaluateRailUnit, openRailAlerts, simulateNextReading, type RailUnit } from './rail'

const unit = (reading: Partial<RailUnit['lastReading']>, extra: Partial<RailUnit> = {}): RailUnit => ({
  id: 'r1', unitNumber: 'AXR-1', railcar: 'ARMN 1', commodity: 'Frozen', setpointC: -18, toleranceC: 2,
  location: 'Yard', railroad: 'CN', history: [], acknowledgedAlerts: [],
  lastReading: { at: iso(5), returnAirC: -18, fuelPct: 80, batteryV: 12.8, ...reading },
  ...extra,
})

describe('evaluateRailUnit', () => {
  it('is healthy within tolerance', () => {
    expect(evaluateRailUnit(unit({ returnAirC: -16.5 }), NOW)).toEqual([])
  })

  it('raises warning then critical temperature excursions', () => {
    expect(evaluateRailUnit(unit({ returnAirC: -15 }), NOW)[0]).toMatchObject({ kind: 'temp_excursion', severity: 'warning' })
    expect(evaluateRailUnit(unit({ returnAirC: -12 }), NOW)[0]).toMatchObject({ kind: 'temp_excursion', severity: 'critical' })
  })

  it('detects low fuel, low battery and stale telemetry', () => {
    const kinds = evaluateRailUnit(unit({ fuelPct: 8, batteryV: 11.5, at: iso(200) }), NOW).map((a) => a.kind)
    expect(kinds).toEqual(['low_fuel', 'low_battery', 'offline'])
  })

  it('hides acknowledged alerts from the open list', () => {
    const u = unit({ fuelPct: 8 }, { acknowledgedAlerts: ['low_fuel'] })
    expect(evaluateRailUnit(u, NOW)).toHaveLength(1)
    expect(openRailAlerts(u, NOW)).toHaveLength(0)
  })
})

describe('simulateNextReading', () => {
  it('is deterministic with an injected random source and drifts toward setpoint', () => {
    const u = unit({ returnAirC: -10 })
    const next = simulateNextReading(u, NOW, () => 0.5)
    expect(next.returnAirC).toBeCloseTo(-11.2, 1)
    expect(next.at).toBe(NOW.toISOString())
  })
})
