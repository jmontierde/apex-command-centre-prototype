import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { CommandPalette } from '@/features/command-palette/CommandPalette'
import { Toaster } from '@/components/ui/Toaster'
import { Logo } from './Logo'
import { Sidebar, SidebarNav } from './Sidebar'
import { Topbar } from './Topbar'

/** Shared chrome for every screen: sidebar, top bar, palette, toasts. */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // On navigation, move focus to main content (screen readers) and scroll to top.
  // The mobile drawer closes itself via SidebarNav's onNavigate.
  useEffect(() => {
    const main = document.getElementById('main')
    main?.focus({ preventScroll: true })
    main?.scrollTo?.({ top: 0 })
  }, [location.pathname])

  return (
    <div className="fixed inset-0 flex overflow-hidden">
      <a href="#main" className="sr-only z-50 rounded bg-brand px-3 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Sidebar />

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-surface">
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <Logo />
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-md p-2 text-ink-muted hover:bg-surface-2" aria-label="Close navigation menu">
                <X className="size-5" />
              </button>
            </div>
            <SidebarNav onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain focus:outline-none">
          <Outlet />
        </main>
        <footer className="shrink-0 border-t border-line bg-bg px-4 py-2 text-center text-[11px] text-ink-faint">
          Prototype · all data is fictional and stored only in this browser · integrations are simulated
        </footer>
      </div>

      <CommandPalette />
      <Toaster />
    </div>
  )
}
