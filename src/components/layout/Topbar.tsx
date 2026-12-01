import { Menu, Search } from 'lucide-react'
import { ROLE_LABEL } from '@/domain/common'
import { useCurrentEmployee, useEmployees } from '@/services/operations'
import { usePreferencesStore } from '@/store/preferencesStore'
import { useCommandPalette } from '@/features/command-palette/useCommandPalette'
import { SimulatedBadge } from '@/components/ui/Badge'
import { Logo } from './Logo'

export function Topbar({ onOpenMenu }: { onOpenMenu(): void }) {
  const employee = useCurrentEmployee()
  const employees = useEmployees()
  const setEmployee = usePreferencesStore((s) => s.setEmployee)
  const openPalette = useCommandPalette((s) => s.open)
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  return (
    <header className="z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onOpenMenu} className="rounded-md p-2 text-ink-muted hover:bg-surface-2 hover:text-ink lg:hidden" aria-label="Open navigation menu">
        <Menu className="size-5" />
      </button>
      <div className="lg:hidden">
        <Logo compact />
      </div>

      <button
        type="button"
        onClick={openPalette}
        className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left text-sm text-ink-faint transition-colors hover:border-line-strong sm:max-w-md"
        aria-label="Search everything (command palette)"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">Search units, incidents, work orders…</span>
        <kbd className="ml-auto hidden rounded border border-line-strong px-1.5 py-0.5 font-sans text-[11px] text-ink-muted sm:inline">{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden md:block">
          <SimulatedBadge label="Demo data" />
        </div>
        <label className="sr-only" htmlFor="role-switcher">
          Signed-in employee (demo)
        </label>
        <div className="flex items-center gap-2">
          <span aria-hidden className="grid size-9 place-items-center rounded-full bg-surface-3 text-xs font-semibold text-ink ring-1 ring-line-strong">
            {employee.initials}
          </span>
          <select
            id="role-switcher"
            value={employee.id}
            onChange={(e) => setEmployee(e.target.value)}
            className="hidden max-w-64 rounded-md border-0 bg-transparent py-1 pr-6 text-sm text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-brand sm:block"
            title="Switch demo employee / role"
          >
            {employees.map((e) => (
              <option key={e.id} value={e.id} className="bg-surface">
                {e.name} · {ROLE_LABEL[e.role]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  )
}
