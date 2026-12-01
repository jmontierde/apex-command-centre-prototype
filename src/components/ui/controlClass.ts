import { cn } from '@/lib/cn'

/** Shared form-control styling. */
export const control =
  'w-full rounded-lg border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-brand aria-[invalid=true]:border-red-500/70'

/** Standalone control styling for filters etc. */
export const controlClass = cn(control, 'border-line')
