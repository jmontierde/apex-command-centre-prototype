import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { FlaskConical } from 'lucide-react'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-md border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        destructive: 'bg-destructive/10 text-destructive',
        outline: 'border-border text-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        neutral: 'bg-surface-3 text-ink-muted ring-1 ring-line-strong ring-inset',
        red: 'bg-red-500/12 text-red-300 ring-1 ring-red-500/30 ring-inset',
        amber: 'bg-amber-500/12 text-amber-300 ring-1 ring-amber-500/30 ring-inset',
        green: 'bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-500/30 ring-inset',
        blue: 'bg-blue-500/12 text-blue-300 ring-1 ring-blue-500/30 ring-inset',
        violet: 'bg-purple-500/12 text-purple-300 ring-1 ring-purple-500/30 ring-inset',
        teal: 'bg-teal-500/12 text-teal-300 ring-1 ring-teal-500/30 ring-inset',
        orange: 'bg-orange-500/12 text-orange-300 ring-1 ring-orange-500/30 ring-inset',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

export type Tone = 'neutral' | 'red' | 'amber' | 'green' | 'blue' | 'violet' | 'teal' | 'orange'

function Badge({
  className,
  variant,
  tone = 'neutral',
  asChild = false,
  dot,
  children,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    tone?: Tone
    dot?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp data-slot="badge" data-variant={variant ?? tone} className={cn(badgeVariants({ variant: variant ?? tone }), className)} {...props}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </Comp>
  )
}

function SimulatedBadge({ label = 'Simulated' }: { label?: string }) {
  return (
    <span
      title="This data or integration is simulated for the prototype"
      className="inline-flex items-center gap-1 rounded-md border border-dashed border-amber-500/40 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-300/90"
    >
      <FlaskConical aria-hidden className="size-3" />
      {label}
    </span>
  )
}

export { Badge, SimulatedBadge }
