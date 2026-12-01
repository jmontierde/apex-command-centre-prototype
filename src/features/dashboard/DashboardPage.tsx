import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, EyeOff, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROLE_LABEL } from '@/domain/common'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { useCurrentEmployee } from '@/services/operations'
import { ALL_WIDGETS, WIDGET_LABEL, layoutFor, moveWidget, toggleWidget, usePreferencesStore } from '@/store/preferencesStore'
import { WIDGETS } from './widgets/registry'

function greeting(now: Date) {
  const h = now.getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const dateFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })

/**
 * The Command Centre home. Improvement #3: the layout is role-based (each
 * role gets a sensible default) and customisable per role (show/hide/reorder),
 * persisted locally.
 */
export function DashboardPage() {
  const now = useNow()
  const employee = useCurrentEmployee()
  const { layouts, setLayout, resetLayout } = usePreferencesStore()
  const layout = layoutFor(employee.role, layouts)
  const [editing, setEditing] = useState(false)
  const hidden = ALL_WIDGETS.filter((w) => !layout.includes(w))

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-muted">{dateFmt.format(now)}</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
            {greeting(now)}, {employee.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Command Centre · <span className="text-ink">{ROLE_LABEL[employee.role]}</span> view
          </p>
        </div>
        <div className="flex gap-2">
          {editing && (
            <Button size="sm" variant="ghost" onClick={() => resetLayout(employee.role)} icon={<RotateCcw className="size-4" aria-hidden />}>
              Reset
            </Button>
          )}
          <Button size="sm" variant={editing ? 'primary' : 'secondary'} onClick={() => setEditing((e) => !e)} aria-pressed={editing} icon={editing ? <Check className="size-4" aria-hidden /> : <SlidersHorizontal className="size-4" aria-hidden />}>
            {editing ? 'Done' : 'Customize'}
          </Button>
        </div>
      </div>

      {editing && hidden.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line-strong p-3">
          <span className="text-sm text-ink-muted">Add widget:</span>
          {hidden.map((w) => (
            <Button key={w} size="sm" onClick={() => setLayout(employee.role, toggleWidget(layout, w))} icon={<Plus className="size-3.5" aria-hidden />}>
              {WIDGET_LABEL[w]}
            </Button>
          ))}
        </div>
      )}

      <div className="grid grid-flow-row-dense grid-cols-1 gap-5 lg:grid-cols-12">
        {layout.map((id, index) => {
          const { component: Widget, span } = WIDGETS[id]
          return (
            <div key={id} className={cn('flex min-w-0 flex-col', span, editing && 'rounded-xl ring-1 ring-dashed ring-line-strong ring-offset-4 ring-offset-bg')}>
              {editing && (
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-ink-faint">{WIDGET_LABEL[id]}</span>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" aria-label={`Move ${WIDGET_LABEL[id]} up`} disabled={index === 0} onClick={() => setLayout(employee.role, moveWidget(layout, id, -1))}>
                      <ArrowUp className="size-4" />
                    </Button>
                    <Button size="sm" variant="ghost" aria-label={`Move ${WIDGET_LABEL[id]} down`} disabled={index === layout.length - 1} onClick={() => setLayout(employee.role, moveWidget(layout, id, 1))}>
                      <ArrowDown className="size-4" />
                    </Button>
                    <Button size="sm" variant="ghost" aria-label={`Hide ${WIDGET_LABEL[id]}`} onClick={() => setLayout(employee.role, toggleWidget(layout, id))}>
                      <EyeOff className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
              <div className="flex min-h-0 flex-1 flex-col">
                <Widget now={now} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
