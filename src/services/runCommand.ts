import { toast } from '@/store/toastStore'

export type CommandResult<T> = { ok: true; value: T } | { ok: false; error: string }

/**
 * Run a write command, surfacing domain errors (invalid transition, missing
 * provider, …) as toasts instead of crashing the screen.
 */
export function runCommand<T>(fn: () => T, successMessage?: string | ((result: T) => string)): CommandResult<T> {
  try {
    const value = fn()
    if (successMessage) toast.success(typeof successMessage === 'function' ? successMessage(value) : successMessage)
    return { ok: true, value }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Something went wrong.'
    toast.error(error)
    return { ok: false, error }
  }
}
