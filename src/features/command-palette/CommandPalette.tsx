import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Compass, Search, Sparkles, Train, Truck, Wrench, type LucideIcon } from 'lucide-react'
import { searchItems, type SearchGroup, type SearchItem } from '@/domain/search'
import { useSearchIndex } from '@/services/operations'
import { cn } from '@/lib/cn'
import { useCommandPalette } from './useCommandPalette'

const GROUP_ICON: Record<SearchGroup, LucideIcon> = {
  Navigation: Compass,
  Actions: Sparkles,
  'OTR incidents': Truck,
  'Shop work orders': Wrench,
  'Rail units': Train,
}

/** Opens on Ctrl/⌘+K or "/" from anywhere. */
function useGlobalShortcut() {
  const { toggle, open } = useCommandPalette()
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        toggle()
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, open])
}

export function CommandPalette() {
  useGlobalShortcut()
  const { isOpen, close } = useCommandPalette()
  if (!isOpen) return null
  return <PaletteDialog onClose={close} />
}

function PaletteDialog({ onClose }: { onClose(): void }) {
  const index = useSearchIndex()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchItems(index, query, 14), [index, query])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const go = (item: SearchItem | undefined) => {
    if (!item) return
    onClose()
    navigate(item.href)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  // Group while preserving rank order.
  const groups: [SearchGroup, { item: SearchItem; i: number }[]][] = []
  results.forEach((item, i) => {
    const g = groups.find(([name]) => name === item.group)
    if (g) g[1].push({ item, i })
    else groups.push([item.group, [{ item, i }]])
  })

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="presentation">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative w-full max-w-xl overflow-hidden rounded-xl border border-line-strong bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-ink-faint" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Search units, incidents, work orders, or jump to…"
            className="h-14 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
            role="combobox"
            aria-label="Search the Command Centre"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
            aria-autocomplete="list"
          />
          <kbd className="rounded border border-line-strong px-1.5 py-0.5 text-[11px] text-ink-muted">Esc</kbd>
        </div>
        <ul id="palette-results" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto py-2">
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-muted">No matches for “{query}”.</li>}
          {groups.map(([group, rows]) => {
            const Icon = GROUP_ICON[group]
            return (
              <li key={group} role="presentation">
                <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{group}</p>
                <ul role="presentation">
                  {rows.map(({ item, i }) => (
                    <li
                      key={item.id}
                      id={`palette-${item.id}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(item)}
                      className={cn('mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2', i === active ? 'bg-surface-3' : '')}
                    >
                      <Icon className="size-4 shrink-0 text-ink-muted" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-ink">{item.title}</p>
                        <p className="truncate text-xs text-ink-muted">{item.subtitle}</p>
                      </div>
                      {i === active && <ArrowRight className="size-4 text-ink-muted" aria-hidden />}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-ink-faint">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  )
}
