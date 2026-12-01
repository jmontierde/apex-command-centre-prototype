/**
 * Data-access seam for the UI.
 *
 * Components read and write operational data ONLY through these hooks; they
 * never import the store directly. Today the hooks are backed by a
 * browser-local Zustand store. To move to a real backend, re-implement these
 * hooks (e.g. with TanStack Query + fetch) keeping the same signatures, and the
 * feature screens do not change.
 */
import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { deriveActivityFeed } from '@/domain/activity'
import { deriveAttentionItems } from '@/domain/attention'
import type { Employee } from '@/domain/common'
import { buildSearchIndex } from '@/domain/search'
import { selectData, useOperationsStore } from '@/store/operationsStore'
import { usePreferencesStore } from '@/store/preferencesStore'

export const useIncidents = () => useOperationsStore((s) => s.incidents)
export const useIncident = (id: string | undefined) => useOperationsStore((s) => s.incidents.find((i) => i.id === id))
export const useProviders = () => useOperationsStore((s) => s.providers)
export const useWorkOrders = () => useOperationsStore((s) => s.workOrders)
export const useWorkOrder = (id: string | undefined) => useOperationsStore((s) => s.workOrders.find((w) => w.id === id))
export const useTechnicians = () => useOperationsStore((s) => s.technicians)
export const useInventory = () => useOperationsStore((s) => s.inventory)
export const useRailUnits = () => useOperationsStore((s) => s.railUnits)
export const useEmployees = () => useOperationsStore((s) => s.employees)
export const useOperationsData = () => useOperationsStore(useShallow(selectData))

export function useCurrentEmployee(): Employee {
  const employees = useEmployees()
  const employeeId = usePreferencesStore((s) => s.employeeId)
  // Seed data always contains at least one employee.
  return employees.find((e) => e.id === employeeId) ?? employees[0]!
}

export function useAttentionItems(now: Date) {
  const data = useOperationsData()
  return useMemo(() => deriveAttentionItems(data, now), [data, now])
}

export function useActivityFeed(limit?: number) {
  const data = useOperationsData()
  return useMemo(() => deriveActivityFeed(data, limit), [data, limit])
}

export function useSearchIndex() {
  const data = useOperationsData()
  return useMemo(() => buildSearchIndex(data), [data])
}

/**
 * Write operations, with the acting employee injected so every audit-trail
 * entry is attributed. Errors (e.g. invalid transitions) are thrown to the
 * caller; see `runCommand` for the standard UI handling.
 */
export function useCommands() {
  const actor = useCurrentEmployee().name
  const s = useOperationsStore(
    useShallow((st) => ({
      createIncident: st.createIncident,
      changeIncidentStatus: st.changeIncidentStatus,
      addIncidentNote: st.addIncidentNote,
      convertIncident: st.convertIncident,
      changeWorkOrderStatus: st.changeWorkOrderStatus,
      assignTechnician: st.assignTechnician,
      addWorkOrderNote: st.addWorkOrderNote,
      acknowledgeRailAlert: st.acknowledgeRailAlert,
      simulateTelemetryTick: st.simulateTelemetryTick,
      resetDemoData: st.resetDemoData,
    })),
  )
  return useMemo(
    () => ({
      createIncident: (draft: Parameters<typeof s.createIncident>[0]) => s.createIncident(draft, actor),
      changeIncidentStatus: (id: string, to: Parameters<typeof s.changeIncidentStatus>[1], opts?: Parameters<typeof s.changeIncidentStatus>[3]) =>
        s.changeIncidentStatus(id, to, actor, opts),
      addIncidentNote: (id: string, note: string) => s.addIncidentNote(id, note, actor),
      convertIncident: (id: string) => s.convertIncident(id, actor),
      changeWorkOrderStatus: (id: string, to: Parameters<typeof s.changeWorkOrderStatus>[1]) => s.changeWorkOrderStatus(id, to, actor),
      assignTechnician: (id: string, techId: string, bay?: string | null) => s.assignTechnician(id, techId, actor, bay),
      addWorkOrderNote: (id: string, note: string) => s.addWorkOrderNote(id, note, actor),
      acknowledgeRailAlert: s.acknowledgeRailAlert,
      simulateTelemetryTick: () => s.simulateTelemetryTick(),
      resetDemoData: s.resetDemoData,
    }),
    [s, actor],
  )
}
