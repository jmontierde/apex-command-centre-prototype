import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData } from '@/data/seed'
import { convertIncidentToWorkOrder } from '@/domain/conversion'
import type { OperationsData } from '@/domain/operations'
import type { IncidentDraft, IncidentStatus } from '@/domain/otr'
import type { RailAlertKind } from '@/domain/rail'
import { simulateNextReading } from '@/domain/rail'
import type { WorkOrderStatus } from '@/domain/shop'
import * as wf from '@/domain/workflow'
import { createId, nextRef } from '@/lib/id'

export const STORAGE_KEY = 'apex-command-centre:operations'
export const STORAGE_VERSION = 3
const RAIL_HISTORY_POINTS = 24

export interface OperationsActions {
  createIncident(draft: IncidentDraft, actor: string): string
  changeIncidentStatus(id: string, to: IncidentStatus, actor: string, opts?: { providerId?: string; note?: string }): void
  addIncidentNote(id: string, note: string, actor: string): void
  /** Converts an incident to a Shop work order and returns the new work order id. */
  convertIncident(id: string, actor: string): string
  changeWorkOrderStatus(id: string, to: WorkOrderStatus, actor: string): void
  assignTechnician(id: string, technicianId: string, actor: string, bay?: string | null): void
  addWorkOrderNote(id: string, note: string, actor: string): void
  acknowledgeRailAlert(unitId: string, kind: RailAlertKind): void
  /** SIMULATED: advance every rail unit's telemetry by one reading. */
  simulateTelemetryTick(random?: () => number): void
  resetDemoData(): void
}

export type OperationsState = OperationsData & OperationsActions

function mustFind<T extends { id: string }>(list: readonly T[], id: string, label: string): T {
  const found = list.find((x) => x.id === id)
  if (!found) throw new wf.WorkflowError(`${label} ${id} not found.`)
  return found
}

const replace = <T extends { id: string }>(list: readonly T[], next: T): T[] =>
  list.map((x) => (x.id === next.id ? next : x))

const ctx = (actor: string) => ({ actor, now: new Date().toISOString() })

/**
 * Single client-side store for operational data. Actions are deliberately
 * thin: they look up entities, delegate to pure domain functions in
 * `@/domain/*`, and write the results back. Errors from the domain layer
 * propagate to the caller so the UI can show them.
 */
export const useOperationsStore = create<OperationsState>()(
  persist(
    (set, get) => ({
      ...createSeedData(),

      createIncident(draft, actor) {
        const { incidents } = get()
        const incident = wf.createIncident(
          draft,
          { id: createId('inc'), ref: nextRef('OTR', incidents.map((i) => i.ref)) },
          ctx(actor),
        )
        set({ incidents: [incident, ...incidents] })
        return incident.id
      },

      changeIncidentStatus(id, to, actor, opts = {}) {
        const { incidents, providers } = get()
        const incident = mustFind(incidents, id, 'Incident')
        const provider = opts.providerId ? mustFind(providers, opts.providerId, 'Provider') : null
        const next = wf.changeIncidentStatus(incident, to, { ...ctx(actor), provider, note: opts.note })
        set({ incidents: replace(incidents, next) })
      },

      addIncidentNote(id, note, actor) {
        const { incidents } = get()
        set({ incidents: replace(incidents, wf.addIncidentNote(mustFind(incidents, id, 'Incident'), note, ctx(actor))) })
      },

      convertIncident(id, actor) {
        const { incidents, workOrders, providers } = get()
        const incident = mustFind(incidents, id, 'Incident')
        const { workOrder, incident: updated } = convertIncidentToWorkOrder({
          incident,
          provider: providers.find((p) => p.id === incident.providerId) ?? null,
          workOrderId: createId('wo'),
          workOrderRef: nextRef('WO', workOrders.map((w) => w.ref), 2300),
          ...ctx(actor),
        })
        // Both writes happen in one `set` so the link can never be half-applied.
        set({ incidents: replace(incidents, updated), workOrders: [workOrder, ...workOrders] })
        return workOrder.id
      },

      changeWorkOrderStatus(id, to, actor) {
        const { workOrders } = get()
        set({ workOrders: replace(workOrders, wf.changeWorkOrderStatus(mustFind(workOrders, id, 'Work order'), to, ctx(actor))) })
      },

      assignTechnician(id, technicianId, actor, bay) {
        const { workOrders, technicians } = get()
        const tech = mustFind(technicians, technicianId, 'Technician')
        set({ workOrders: replace(workOrders, wf.assignTechnician(mustFind(workOrders, id, 'Work order'), tech, { ...ctx(actor), bay })) })
      },

      addWorkOrderNote(id, note, actor) {
        const { workOrders } = get()
        set({ workOrders: replace(workOrders, wf.addWorkOrderNote(mustFind(workOrders, id, 'Work order'), note, ctx(actor))) })
      },

      acknowledgeRailAlert(unitId, kind) {
        const { railUnits } = get()
        const unit = mustFind(railUnits, unitId, 'Rail unit')
        if (unit.acknowledgedAlerts.includes(kind)) return
        set({ railUnits: replace(railUnits, { ...unit, acknowledgedAlerts: [...unit.acknowledgedAlerts, kind] }) })
      },

      simulateTelemetryTick(random = Math.random) {
        const now = new Date()
        set({
          railUnits: get().railUnits.map((u) => {
            const reading = simulateNextReading(u, now, random)
            return { ...u, lastReading: reading, history: [...u.history, reading].slice(-RAIL_HISTORY_POINTS) }
          }),
        })
      },

      resetDemoData() {
        set(createSeedData(new Date()))
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Persist data only; actions are recreated on load.
      partialize: (s): OperationsData => ({
        incidents: s.incidents,
        workOrders: s.workOrders,
        railUnits: s.railUnits,
        providers: s.providers,
        technicians: s.technicians,
        inventory: s.inventory,
        employees: s.employees,
      }),
      // Unknown/older versions fall back to a fresh seed rather than crashing.
      migrate: () => createSeedData(new Date()),
    },
  ),
)

/** Snapshot of just the data (no actions), e.g. for derived selectors. */
export function selectData(s: OperationsState): OperationsData {
  return {
    incidents: s.incidents,
    workOrders: s.workOrders,
    railUnits: s.railUnits,
    providers: s.providers,
    technicians: s.technicians,
    inventory: s.inventory,
    employees: s.employees,
  }
}
