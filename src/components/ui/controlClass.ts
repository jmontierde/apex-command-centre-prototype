import { cn } from '@/lib/cn'

/** Shared form-control styling. */
export const control =
  'h-10 w-full rounded-lg border bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive'

/** Standalone control styling for filters etc. */
export const controlClass = cn(control, 'border-line')

/** Toolbar filters share one width so status, priority, and sort line up. */
export const filterControlClass = 'w-full shrink-0 sm:w-56'

/** Employee switchers in the top bar and Settings stay the same width. */
export const employeeControlClass = 'w-full sm:w-80'
