import { describe, expect, it } from 'vitest'
import { createSeedData } from '@/data/seed'
import { NOW } from '@/test/factories'
import { answerQuestion, detectIntent } from './assistantEngine'

const data = createSeedData(NOW)

describe('assistant engine (simulated)', () => {
  it.each([
    ['Give me a shift briefing', 'briefing'],
    ['which calls might breach SLA?', 'sla'],
    ['any reefer temperature issues', 'rail'],
    ['what can we invoice', 'invoice'],
    ['technician workload please', 'workload'],
    ['parts to reorder', 'inventory'],
    ['status of tr-204', 'unit'],
    ['hello', 'help'],
  ])('detects "%s" as %s', (q, intent) => {
    expect(detectIntent(q)).toBe(intent)
  })

  it('answers unit lookups across OTR and Shop with deep links', () => {
    const a = answerQuestion('Status of RF-118', data, NOW)
    expect(a.lines.map((l) => l.href)).toEqual(expect.arrayContaining(['/otr/incidents/inc_1036', '/shop/work-orders/wo_2316']))
  })

  it('lists un-dispatched incidents most urgent first', () => {
    const a = answerQuestion('dispatch sla risk', data, NOW)
    expect(a.lines[0]?.text).toContain('OTR-1041')
    expect(a.lines).toHaveLength(3)
  })

  it('builds a briefing grounded in the same attention feed as the dashboard', () => {
    const a = answerQuestion('briefing', data, NOW)
    expect(a.text).toMatch(/5 active roadside calls \(1 past dispatch SLA\)/)
    expect(a.lines.length).toBeGreaterThan(0)
  })
})
