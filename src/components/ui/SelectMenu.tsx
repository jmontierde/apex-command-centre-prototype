import type { FocusEventHandler } from 'react'
import { cn } from '@/lib/cn'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

export interface SelectOption {
  value: string
  label: string
}

interface SelectMenuProps {
  id?: string
  value: string
  onValueChange: (value: string) => void
  options: readonly SelectOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
  contentAlign?: 'start' | 'end'
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
  onBlur?: FocusEventHandler<HTMLButtonElement>
}

/** shadcn select with the app's option list. The menu matches the trigger width. */
export function SelectMenu({
  id,
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  disabled,
  className,
  contentAlign = 'start',
  onBlur,
  ...aria
}: SelectMenuProps) {
  const items = options.filter((option) => option.value !== '')
  return (
    <Select value={value === '' ? undefined : value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger id={id} className={cn(className)} onBlur={onBlur} {...aria}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent align={contentAlign}>
        {items.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
