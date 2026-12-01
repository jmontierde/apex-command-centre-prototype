import { Activity, LayoutDashboard, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_LIST } from '@/app/apps'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-surface-3 text-ink' : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
  )

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      <div className="flex flex-col gap-1">
        <NavLink to="/" end className={linkClass} onClick={onNavigate}>
          <LayoutDashboard className="size-4" aria-hidden /> Command Centre
        </NavLink>
      </div>

      <div>
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Applications</p>
        <div className="flex flex-col gap-1">
          {APP_LIST.map((app) => (
            <NavLink key={app.id} to={app.basePath} className={linkClass} onClick={onNavigate}>
              {({ isActive }) => (
                <>
                  <span aria-hidden className={cn('absolute inset-y-1.5 left-0 w-0.5 rounded-full', isActive ? app.accent.bar : 'bg-transparent')} />
                  <app.icon className={cn('size-4', app.accent.text)} aria-hidden />
                  {app.name}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Platform</p>
        <NavLink to="/activity" className={linkClass} onClick={onNavigate}>
          <Activity className="size-4" aria-hidden /> Activity
        </NavLink>
        <NavLink to="/settings" className={linkClass} onClick={onNavigate}>
          <Settings className="size-4" aria-hidden /> Settings
        </NavLink>
      </div>
    </nav>
  )
}

export function Sidebar() {
  return (
    <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-line bg-surface lg:flex">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Logo />
      </div>
      <SidebarNav />
      <div className="border-t border-line px-5 py-4 text-[11px] leading-relaxed text-ink-faint">
        <span className="mb-2 block h-0.5 w-6 bg-brand" />
        Prototype · fictional data
        <br />
        Keep equipment moving.
      </div>
    </aside>
  )
}
