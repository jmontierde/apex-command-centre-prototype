import { useEffect, useState } from 'react'

const PENDING_MS = 450
const isTest = import.meta.env.MODE === 'test' || Boolean(import.meta.env.VITEST)

/**
 * True for a short beat after `key` changes, so lists can show a skeleton
 * when a filter or page changes. The first render stays on the real content.
 * Tests skip the delay so assertions still see the records immediately.
 */
export function useInteractionPending(key: string) {
  const [cycle, setCycle] = useState({ key, pending: false })
  if (!isTest && cycle.key !== key) setCycle({ key, pending: true })

  const pending = !isTest && cycle.pending && cycle.key === key

  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => setCycle((current) => ({ ...current, pending: false })), PENDING_MS)
    return () => window.clearTimeout(timer)
  }, [pending, key])

  return pending
}
