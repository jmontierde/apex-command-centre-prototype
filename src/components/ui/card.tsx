import * as React from 'react'
import { cn } from 'cn'

function Card({ className, ...props }: React.ComponentProps<'section'>) {
  return <section data-slot="card" className={cn('rounded-xl border bg-card text-card-foreground', className)} {...props} />
}

function CardTitle({ className, ...props }: React.ComponentProps<'h2'>) {
  return <h2 data-slot="card-title" className={cn('truncate text-[15px] font-semibold', className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cn('truncate text-xs text-muted-foreground', className)} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cn('shrink-0', className)} {...props} />
}

function CardHeader({
  className,
  title,
  subtitle,
  action,
  icon,
  id,
  children,
  ...props
}: React.ComponentProps<'header'> & {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  action?: React.ReactNode
  icon?: React.ReactNode
  id?: string
}) {
  if (title != null || subtitle != null || icon != null || action != null) {
    return (
      <header data-slot="card-header" className={cn('flex items-start justify-between gap-3 border-b px-4 py-3 sm:px-5', className)} {...props}>
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? <span className="text-muted-foreground">{icon}</span> : null}
          <div className="min-w-0">
            {title != null ? <CardTitle id={id}>{title}</CardTitle> : null}
            {subtitle != null ? <CardDescription>{subtitle}</CardDescription> : null}
          </div>
        </div>
        {action ? <CardAction>{action}</CardAction> : null}
      </header>
    )
  }

  return (
    <header data-slot="card-header" className={cn('flex items-start justify-between gap-3 border-b px-4 py-3 sm:px-5', className)} {...props}>
      {children}
    </header>
  )
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-4 py-4 sm:px-5', className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex items-center border-t px-4 py-3 sm:px-5', className)} {...props} />
}

const CardBody = CardContent

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent, CardBody }
