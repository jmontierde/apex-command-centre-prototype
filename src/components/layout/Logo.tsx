export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <path d="M16 3 29 28H3L16 3Z" fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M16 12 22.5 24h-13L16 12Z" fill="var(--color-brand)" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-wide text-ink">APEX</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-ink-faint">Command Centre</p>
        </div>
      )}
    </div>
  )
}
