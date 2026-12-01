/**
 * SIMULATED assistant. This is a deterministic, rule-based intent matcher over
 * the demo data — there is no language model and no network call. It exists to
 * show where an AI assistant would sit in the platform and what kind of
 * grounded, linkable answers it should give. In production this module would
 * be replaced by a server endpoint that calls an LLM with tool access to the
 * same data (see CODE_TOUR.md).
 */
import { deriveAttentionItems } from '@/domain/attention'
import type { OperationsData } from '@/domain/operations'
import { INCIDENT_STATUS_LABEL, getDispatchSla, isIncidentActive } from '@/domain/otr'
import { RAIL_ALERT_LABEL, openRailAlerts } from '@/domain/rail'
import { WORK_ORDER_STATUS_LABEL, isLowStock, isWorkOrderOpen } from '@/domain/shop'
import { formatMinutes } from '@/lib/format'

export interface AnswerLine {
  text: string
  href?: string
}

export interface AssistantAnswer {
  intent: Intent
  text: string
  lines: AnswerLine[]
}

export type Intent = 'briefing' | 'sla' | 'rail' | 'invoice' | 'workload' | 'inventory' | 'unit' | 'help'

export const SUGGESTED_PROMPTS = [
  'Give me a shift briefing',
  'Which roadside calls are at risk of missing SLA?',
  'Any rail reefer temperature problems?',
  'What is ready to invoice?',
  'Show technician workload',
  'Which parts need reordering?',
  'Status of RF-118',
]

const INTENT_KEYWORDS: [Intent, RegExp][] = [
  ['briefing', /\b(brief|briefing|summary|summar|overview|shift|today|morning|handover)\b/],
  ['sla', /\b(sla|dispatch|overdue|late|risk|breach|roadside|otr|incident)/],
  ['rail', /\b(rail|reefer|temp|temperature|excursion|fuel|battery)/],
  ['invoice', /\b(invoice|invoicing|billing|bill)/],
  ['workload', /\b(technician|tech|workload|capacity|busy|bay)/],
  ['inventory', /\b(part|parts|inventory|stock|reorder)/],
]

const UNIT_PATTERN = /\b([A-Z]{2,4})-?(\d{2,5})\b/i

export function detectIntent(question: string): Intent {
  if (UNIT_PATTERN.test(question) && !/\b(sla|briefing)\b/i.test(question)) return 'unit'
  const q = question.toLowerCase()
  for (const [intent, re] of INTENT_KEYWORDS) if (re.test(q)) return intent
  return 'help'
}

export function answerQuestion(question: string, data: OperationsData, now: Date): AssistantAnswer {
  const intent = detectIntent(question)
  switch (intent) {
    case 'briefing':
      return briefing(data, now)
    case 'sla': {
      const atRisk = data.incidents
        .filter((i) => isIncidentActive(i) && !i.dispatchedAt)
        .map((i) => ({ i, sla: getDispatchSla(i, now) }))
        .sort((a, b) => (a.sla.minutesRemaining ?? 0) - (b.sla.minutesRemaining ?? 0))
      return {
        intent,
        text: atRisk.length ? `${atRisk.length} roadside call${atRisk.length > 1 ? 's are' : ' is'} still waiting for a provider. Most urgent first:` : 'Every active roadside call has a provider dispatched.',
        lines: atRisk.map(({ i, sla }) => ({
          text: `${i.ref} · ${i.unitNumber} (${i.priority}) — ${sla.state === 'breached' ? `SLA breached by ${formatMinutes(-(sla.minutesRemaining ?? 0))}` : `${formatMinutes(sla.minutesRemaining ?? 0)} left`} · ${i.location}`,
          href: `/otr/incidents/${i.id}`,
        })),
      }
    }
    case 'rail': {
      const rows = data.railUnits.flatMap((u) => openRailAlerts(u, now).map((a) => ({ u, a })))
      return {
        intent,
        text: rows.length ? `${rows.length} open rail alert${rows.length > 1 ? 's' : ''} across ${new Set(rows.map((r) => r.u.id)).size} unit(s):` : 'All rail reefers are within thresholds.',
        lines: rows.map(({ u, a }) => ({ text: `${u.unitNumber} (${u.commodity}) — ${RAIL_ALERT_LABEL[a.kind]}: ${a.message}`, href: `/rail?unit=${u.id}` })),
      }
    }
    case 'invoice': {
      const ready = data.workOrders.filter((w) => w.status === 'ready_to_invoice')
      const hours = ready.reduce((h, w) => h + w.estimateHours, 0)
      return {
        intent,
        text: ready.length ? `${ready.length} work order${ready.length > 1 ? 's are' : ' is'} ready to invoice (~${hours} labour hours):` : 'Nothing is waiting to be invoiced.',
        lines: ready.map((w) => ({ text: `${w.ref} · ${w.unitNumber} — ${w.customer}`, href: `/shop/work-orders/${w.id}` })),
      }
    }
    case 'workload': {
      const rows = data.technicians.map((t) => {
        const jobs = data.workOrders.filter((w) => w.technicianId === t.id && isWorkOrderOpen(w))
        return { t, jobs, hours: jobs.reduce((h, j) => h + j.estimateHours, 0) }
      })
      const free = rows.filter((r) => r.jobs.length === 0).map((r) => r.t.name)
      return {
        intent,
        text: `Open work by technician.${free.length ? ` Available now: ${free.join(', ')}.` : ''}`,
        lines: rows.map((r) => ({ text: `${r.t.name} (${r.t.specialty}) — ${r.jobs.length} job(s), ${r.hours} h`, href: '/shop/technicians' })),
      }
    }
    case 'inventory': {
      const low = data.inventory.filter(isLowStock)
      return {
        intent,
        text: low.length ? `${low.length} part${low.length > 1 ? 's are' : ' is'} at or below reorder point:` : 'All parts are above their reorder points.',
        lines: low.map((i) => ({ text: `${i.name} (${i.sku}) — ${i.onHand} on hand, reorder at ${i.reorderPoint}`, href: '/shop/inventory' })),
      }
    }
    case 'unit':
      return unitLookup(question, data, now)
    case 'help':
      return {
        intent,
        text: "I can answer questions about today's operations using the demo data. Try one of these:",
        lines: SUGGESTED_PROMPTS.map((p) => ({ text: p })),
      }
  }
}

function briefing(data: OperationsData, now: Date): AssistantAnswer {
  const active = data.incidents.filter(isIncidentActive)
  const breached = active.filter((i) => getDispatchSla(i, now).state === 'breached')
  const railAlerts = data.railUnits.reduce((n, u) => n + openRailAlerts(u, now).length, 0)
  const open = data.workOrders.filter(isWorkOrderOpen)
  const incoming = open.filter((w) => w.status === 'incoming').length
  const ready = open.filter((w) => w.status === 'ready_to_invoice').length
  const top = deriveAttentionItems(data, now).slice(0, 4)
  return {
    intent: 'briefing',
    text:
      `Shift briefing: ${active.length} active roadside call${active.length === 1 ? '' : 's'}` +
      `${breached.length ? ` (${breached.length} past dispatch SLA)` : ''}, ${railAlerts} open rail alert${railAlerts === 1 ? '' : 's'}, ` +
      `${open.length} open work orders with ${incoming} unit${incoming === 1 ? '' : 's'} incoming and ${ready} ready to invoice. Top priorities:`,
    lines: top.map((t) => ({ text: `${t.title} — ${t.detail}`, href: t.href })),
  }
}

function unitLookup(question: string, data: OperationsData, now: Date): AssistantAnswer {
  const m = question.match(UNIT_PATTERN)
  const unit = m ? `${m[1]!.toUpperCase()}-${m[2]}` : ''
  const norm = (s: string) => s.replace('-', '').toUpperCase()
  const lines: AnswerLine[] = [
    ...data.incidents.filter((i) => norm(i.unitNumber) === norm(unit)).map((i) => ({ text: `OTR ${i.ref}: ${INCIDENT_STATUS_LABEL[i.status]} · ${i.location}`, href: `/otr/incidents/${i.id}` })),
    ...data.workOrders.filter((w) => norm(w.unitNumber) === norm(unit)).map((w) => ({ text: `Shop ${w.ref}: ${WORK_ORDER_STATUS_LABEL[w.status]} · ${w.complaint}`, href: `/shop/work-orders/${w.id}` })),
    ...data.railUnits
      .filter((u) => norm(u.unitNumber) === norm(unit))
      .map((u) => {
        const alerts = openRailAlerts(u, now)
        return { text: `Rail ${u.unitNumber}: ${u.lastReading.returnAirC}°C (setpoint ${u.setpointC}°C)${alerts.length ? ` · ${alerts.map((a) => RAIL_ALERT_LABEL[a.kind]).join(', ')}` : ' · healthy'}`, href: `/rail?unit=${u.id}` }
      }),
  ]
  return {
    intent: 'unit',
    text: lines.length ? `Here's everything I found for ${unit} across Apex apps:` : `I couldn't find ${unit} in OTR, Shop or Rail.`,
    lines,
  }
}
