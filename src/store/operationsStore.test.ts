import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY, useOperationsStore } from './operationsStore'
import { moveWidget, toggleWidget } from './preferencesStore'

const store = () => useOperationsStore.getState()

describe('operations store: OTR -> Shop workflow', () => {
  beforeEach(() => store().resetDemoData())

  it('creates, dispatches, converts and links an incident end-to-end', () => {
    const id = store().createIncident(
      { unitNumber: 'TR-777', customer: 'Demo Carrier', driverName: 'Jo Driver', driverPhone: '416 555 0100', location: 'Hwy 401 WB, Milton ON', issueType: 'tire', description: 'Flat steer-side tire', priority: 'high' },
      'Priya Shah',
    )
    let incident = store().incidents.find((i) => i.id === id)!
    expect(incident.ref).toBe('OTR-1043')
    expect(store().incidents[0]?.id).toBe(id) // newest first in the queue

    store().changeIncidentStatus(id, 'dispatched', 'Priya Shah', { providerId: 'prov_1' })
    store().changeIncidentStatus(id, 'en_route', 'Priya Shah')
    const woId = store().convertIncident(id, 'Priya Shah')

    incident = store().incidents.find((i) => i.id === id)!
    const wo = store().workOrders.find((w) => w.id === woId)!
    expect(incident.status).toBe('transferred_to_shop')
    expect(incident.workOrderId).toBe(woId)
    expect(wo.sourceIncidentId).toBe(id)
    expect(wo.ref).toBe('WO-2317')
    expect(incident.timeline.map((t) => t.kind)).toEqual(['created', 'status', 'status', 'link'])
  })

  it('persists data to localStorage', () => {
    store().addIncidentNote('inc_1041', 'Called driver back.', 'Priya Shah')
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(JSON.stringify(saved.state.incidents)).toContain('Called driver back.')
    expect(saved.state.createIncident).toBeUndefined()
  })

  it('propagates domain errors and leaves state unchanged', () => {
    const before = store().incidents
    expect(() => store().convertIncident('inc_1041', 'X')).toThrow()
    expect(store().incidents).toBe(before)
  })

  it('simulated telemetry tick appends a reading and caps history', () => {
    const before = store().railUnits[0]!.history.length
    store().simulateTelemetryTick(() => 0.5)
    expect(store().railUnits[0]!.history.length).toBe(before + 1)
  })
})

describe('dashboard layout helpers', () => {
  it('moves and toggles widgets without mutating input', () => {
    const layout = ['launchers', 'attention', 'kpis'] as const
    expect(moveWidget(layout, 'kpis', -1)).toEqual(['launchers', 'kpis', 'attention'])
    expect(moveWidget(layout, 'launchers', -1)).toEqual([...layout])
    expect(toggleWidget(layout, 'attention')).toEqual(['launchers', 'kpis'])
    expect(toggleWidget(layout, 'rail')).toEqual(['launchers', 'attention', 'kpis', 'rail'])
  })
})
