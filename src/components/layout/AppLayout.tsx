import type { ReactNode } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { APPS } from '@/app/apps'
import type { AppId } from '@/domain/common'
import { cn } from '@/lib/cn'

/**
 * Header shared by every application: breadcrumb back to the Command Centre,
 * app identity, and the app's own sub-navigation.
 */
export function AppLayout({ appId }: { appId: AppId }) {
  const app = APPS[appId]
  return (
    <div className="flex flex-col">
      <div className="relative border-b border-line bg-surface/60">
        <span aria-hidden className={cn('absolute inset-x-0 top-0 h-0.5', app.accent.bar)} />
        <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Link to="/" className="inline-flex items-center gap-1 rounded hover:text-ink">
              <ArrowLeft className="size-3.5" aria-hidden /> Command Centre
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="text-ink" aria-current="page">
              {app.name}
            </span>
          </nav>
          <div className="mt-3 flex items-center gap-3">
            <span className={cn('grid size-10 place-items-center rounded-lg', app.accent.bg)}>
              <app.icon className={cn('size-5', app.accent.text)} aria-hidden />
            </span>
            <div>
              <h1 className="text-xl font-semibold">{app.name}</h1>
              <p className="text-sm text-ink-muted">{app.tagline}</p>
            </div>
          </div>
          <nav aria-label={`${app.name} sections`} className="-mb-px mt-4 flex gap-1 overflow-x-auto">
            {app.nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1 text-sm font-medium transition-colors',
                    isActive ? cn('text-ink', app.accent.tab) : 'border-transparent text-ink-muted hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </div>
    </div>
  )
}

export function PageTitle({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
