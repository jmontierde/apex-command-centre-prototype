import { describe, expect, it } from 'vitest'
import { paginate } from './usePagination'

describe('paginate', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

  it('returns the first page and a 1-based range', () => {
    expect(paginate(items, 1, 5)).toMatchObject({ page: 1, pageCount: 2, total: 7, start: 1, end: 5, items: ['a', 'b', 'c', 'd', 'e'] })
  })

  it('returns the remainder on the last page', () => {
    expect(paginate(items, 2, 5)).toMatchObject({ page: 2, start: 6, end: 7, items: ['f', 'g'] })
  })

  it('clamps a page past the end', () => {
    expect(paginate(items, 9, 5).page).toBe(2)
  })

  it('keeps an empty list on a single blank page', () => {
    expect(paginate([], 3, 5)).toMatchObject({ page: 1, pageCount: 1, total: 0, start: 0, end: 0, items: [] })
  })
})
