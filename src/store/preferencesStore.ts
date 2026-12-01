import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role } from '@/domain/common'

export type WidgetId = 'launchers' | 'attention' | 'kpis' | 'otrQueue' | 'incoming' | 'rail' | 'activity'

export const WIDGET_LABEL: Record<WidgetId, string> = {
  launchers: 'Applications',
  kpis: 'Key numbers',
  attention: 'Needs your attention',
  otrQueue: 'Live roadside queue',
  incoming: 'Incoming units to shop',
  rail: 'Rail reefer health',
  activity: 'Recent activity',
}

/** Role presets: what each kind of employee sees first. */
export const ROLE_LAYOUTS: Record<Role, WidgetId[]> = {
  owner: ['launchers', 'kpis', 'attention', 'incoming', 'rail', 'activity'],
  dispatcher: ['launchers', 'otrQueue', 'attention', 'incoming', 'activity'],
  shop_manager: ['launchers', 'kpis', 'incoming', 'attention', 'activity'],
  rail_analyst: ['launchers', 'rail', 'attention', 'activity'],
}

export const ALL_WIDGETS = Object.keys(WIDGET_LABEL) as WidgetId[]

interface PreferencesState {
  employeeId: string
  /** Per-role custom layouts; falls back to ROLE_LAYOUTS when absent. */
  layouts: Partial<Record<Role, WidgetId[]>>
  setEmployee(id: string): void
  setLayout(role: Role, widgets: WidgetId[]): void
  resetLayout(role: Role): void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      employeeId: 'emp_owner',
      layouts: {},
      setEmployee: (employeeId) => set({ employeeId }),
      setLayout: (role, widgets) => set((s) => ({ layouts: { ...s.layouts, [role]: widgets } })),
      resetLayout: (role) =>
        set((s) => {
          const layouts = { ...s.layouts }
          delete layouts[role]
          return { layouts }
        }),
    }),
    { name: 'apex-command-centre:preferences', version: 1, partialize: (s) => ({ employeeId: s.employeeId, layouts: s.layouts }) },
  ),
)

export function layoutFor(role: Role, layouts: PreferencesState['layouts']): WidgetId[] {
  return layouts[role] ?? ROLE_LAYOUTS[role]
}

/** Move a widget up or down within a layout. Pure helper (unit tested). */
export function moveWidget(layout: readonly WidgetId[], id: WidgetId, delta: -1 | 1): WidgetId[] {
  const i = layout.indexOf(id)
  const j = i + delta
  if (i < 0 || j < 0 || j >= layout.length) return [...layout]
  const next = [...layout]
  ;[next[i], next[j]] = [next[j]!, next[i]!]
  return next
}

export function toggleWidget(layout: readonly WidgetId[], id: WidgetId): WidgetId[] {
  return layout.includes(id) ? layout.filter((w) => w !== id) : [...layout, id]
}
