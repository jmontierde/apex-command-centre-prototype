import { Activity, LayoutDashboard, PanelLeft, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_LIST } from '@/app/apps'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-surface-3 text-ink' : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
  )

export function SidebarNav({ onNavigate, collapsed = false }: { onNavigate?: () => void; collapsed?: boolean }) {
  const itemClass = (state: { isActive: boolean }) => cn(linkClass(state), collapsed && 'justify-center px-2')
  return (
    <nav aria-label="Primary" className={cn('flex flex-1 flex-col gap-6 overflow-y-auto py-4', collapsed ? 'px-2' : 'px-3')}>
      <div className="flex flex-col gap-1">
        <NavLink to="/" end className={itemClass} onClick={onNavigate}>
          <LayoutDashboard className="size-4" aria-hidden /> <span className={cn(collapsed && 'sr-only')}>Command Centre</span>
        </NavLink>
      </div>

      <div>
        <p className={cn('px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint', collapsed && 'sr-only')}>Applications</p>
        <div className="flex flex-col gap-1">
          {APP_LIST.map((app) => (
            <NavLink key={app.id} to={app.basePath} className={itemClass} onClick={onNavigate}>
              {({ isActive }) => (
                <>
                  <span aria-hidden className={cn('absolute inset-y-1.5 left-0 w-0.5 rounded-full', isActive ? app.accent.bar : 'bg-transparent')} />
                  <app.icon className={cn('size-4', app.accent.text)} aria-hidden />
                  <span className={cn(collapsed && 'sr-only')}>{app.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <p className={cn('px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-faint', collapsed && 'sr-only')}>Platform</p>
        <NavLink to="/activity" className={itemClass} onClick={onNavigate}>
          <Activity className="size-4" aria-hidden /> <span className={cn(collapsed && 'sr-only')}>Activity</span>
        </NavLink>
        <NavLink to="/settings" className={itemClass} onClick={onNavigate}>
          <Settings className="size-4" aria-hidden /> <span className={cn(collapsed && 'sr-only')}>Settings</span>
        </NavLink>
      </div>
    </nav>
  )
}

export function Sidebar({ collapsed = false, onToggle }: { collapsed?: boolean; onToggle(): void }) {
  return (
    <aside className={cn('hidden h-full shrink-0 flex-col border-r border-line bg-surface lg:flex', collapsed ? 'w-16' : 'w-60')}>
      <div className={cn('flex h-16 items-center border-b border-line', collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4')}>
        {!collapsed && <Logo />}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-surface-2 hover:text-ink"
        >
          <PanelLeft className="size-5" aria-hidden />
        </button>
      </div>
      <SidebarNav collapsed={collapsed} />
    </aside>
  )
}
