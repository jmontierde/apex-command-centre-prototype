import * as React from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-brand text-white hover:bg-brand-strong',
        primary: 'bg-brand text-white hover:bg-brand-strong',
        secondary: 'border-line-strong bg-surface-2 text-ink hover:bg-surface-3',
        outline: 'border-line-strong bg-surface-2 text-ink hover:bg-surface-3',
        ghost: 'text-ink-muted hover:bg-surface-2 hover:text-ink',
        danger: 'border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20',
        destructive: 'border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20',
        link: 'text-brand underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4',
        md: 'h-10 px-4',
        sm: 'h-8 px-3',
        lg: 'h-11 px-5',
        xs: 'h-6 rounded-md px-2 text-xs',
        icon: 'size-9',
        'icon-xs': 'size-6',
        'icon-sm': 'size-7',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
    },
  },
)

type ButtonVariantProps = VariantProps<typeof buttonVariants>

function Button({
  className,
  variant = 'secondary',
  size = 'md',
  asChild = false,
  icon,
  children,
  type = 'button',
  ...props
}: React.ComponentProps<'button'> &
  ButtonVariantProps & {
    asChild?: boolean
    icon?: React.ReactNode
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...(asChild ? {} : { type })}
      {...props}
    >
      {asChild ? children : (
        <>
          {icon}
          {children}
        </>
      )}
    </Comp>
  )
}

function ButtonLink({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  ...props
}: LinkProps &
  ButtonVariantProps & {
    icon?: React.ReactNode
  }) {
  return (
    <Button variant={variant} size={size} className={typeof className === 'string' ? className : undefined} asChild>
      <Link {...props}>
        {icon}
        {children}
      </Link>
    </Button>
  )
}

export { Button, ButtonLink }
