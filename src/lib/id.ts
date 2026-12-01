/** Small, dependency-free id helpers. */

export function createId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}_${rand}`
}

/** Next sequential human reference, e.g. nextRef('OTR', ['OTR-1041']) => 'OTR-1042'. */
export function nextRef(prefix: string, existing: readonly string[], start = 1000): string {
  const max = existing.reduce((acc, ref) => {
    const n = Number(ref.split('-')[1])
    return Number.isFinite(n) && n > acc ? n : acc
  }, start)
  return `${prefix}-${max + 1}`
}
