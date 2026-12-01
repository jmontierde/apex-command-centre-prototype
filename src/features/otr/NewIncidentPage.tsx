import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wand2 } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { SimulatedBadge } from '@/components/ui/badge'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardBody } from '@/components/ui/card'
import { Field } from '@/components/ui/Field'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { PRIORITY_LABEL, type Priority } from '@/domain/common'
import {
  DISPATCH_SLA_MINUTES,
  EMPTY_INCIDENT_DRAFT,
  ISSUE_TYPE_LABEL,
  isDraftValid,
  validateIncidentDraft,
  type IncidentDraft,
  type IncidentDraftErrors,
  type IssueType,
} from '@/domain/otr'
import { runCommand } from '@/services/runCommand'
import { useCommands } from '@/services/operations'

const SAMPLE: IncidentDraft = {
  unitNumber: 'TR-618',
  customer: 'Maple Route Logistics',
  driverName: 'Derek Lowe',
  driverPhone: '(905) 555-0147',
  location: 'Hwy 401 WB at Exit 320, Milton ON',
  issueType: 'tire',
  description: 'Tire blowout on trailer axle 2 curb side. Driver is safely on the shoulder with hazards on.',
  priority: 'high',
}

export function NewIncidentPage() {
  const navigate = useNavigate()
  const commands = useCommands()
  const [draft, setDraft] = useState<IncidentDraft>(EMPTY_INCIDENT_DRAFT)
  const [submitted, setSubmitted] = useState(false)
  const [touched, setTouched] = useState<Partial<Record<keyof IncidentDraft, boolean>>>({})

  const allErrors = validateIncidentDraft(draft)
  // Show errors for touched fields, or all fields after a submit attempt.
  const errors: IncidentDraftErrors = Object.fromEntries(
    Object.entries(allErrors).filter(([k]) => submitted || touched[k as keyof IncidentDraft]),
  )

  const set = <K extends keyof IncidentDraft>(key: K, value: IncidentDraft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const blur = (key: keyof IncidentDraft) => () => setTouched((t) => ({ ...t, [key]: true }))

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!isDraftValid(allErrors)) {
      // Move focus to the first invalid control for keyboard / screen-reader users.
      requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus())
      return
    }
    const result = runCommand(() => commands.createIncident(draft), 'Incident created and added to the queue.')
    if (result.ok) navigate(`/otr/incidents/${result.value}`)
  }

  return (
    <>
      <PageTitle
        title="Report a roadside breakdown"
        description="Capture the essentials first; everything else can be added as notes on the incident."
        actions={
          <Button variant="ghost" size="sm" onClick={() => { setDraft(SAMPLE); setTouched({}) }} icon={<Wand2 className="size-4" aria-hidden />}>
            Fill sample call
          </Button>
        }
      />
      <Card className="max-w-3xl">
        <form noValidate onSubmit={onSubmit}>
          <CardBody className="grid gap-5 sm:grid-cols-2">
            <fieldset className="contents">
              <legend className="col-span-full text-xs font-semibold uppercase tracking-wider text-ink-faint">Unit & customer</legend>
              <Field label="Unit number" required error={errors.unitNumber} hint="e.g. TR-204">
                {(p) => <input {...p} value={draft.unitNumber} onChange={(e) => set('unitNumber', e.target.value)} onBlur={blur('unitNumber')} autoComplete="off" />}
              </Field>
              <Field label="Customer / carrier" required error={errors.customer}>
                {(p) => <input {...p} value={draft.customer} onChange={(e) => set('customer', e.target.value)} onBlur={blur('customer')} />}
              </Field>
              <Field label="Driver name" required error={errors.driverName}>
                {(p) => <input {...p} value={draft.driverName} onChange={(e) => set('driverName', e.target.value)} onBlur={blur('driverName')} autoComplete="off" />}
              </Field>
              <Field label="Driver phone" required error={errors.driverPhone}>
                {(p) => <input {...p} type="tel" inputMode="tel" value={draft.driverPhone} onChange={(e) => set('driverPhone', e.target.value)} onBlur={blur('driverPhone')} autoComplete="off" />}
              </Field>
            </fieldset>

            <fieldset className="contents">
              <legend className="col-span-full mt-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">Breakdown</legend>
              <Field label="Location" required error={errors.location} hint="Highway, direction, nearest exit or city" className="sm:col-span-2">
                {(p) => <input {...p} value={draft.location} onChange={(e) => set('location', e.target.value)} onBlur={blur('location')} />}
              </Field>
              <Field label="Issue type" required error={errors.issueType}>
                {(p) => (
                  <SelectMenu
                    id={p.id}
                    aria-invalid={p['aria-invalid']}
                    aria-describedby={p['aria-describedby']}
                    className={p.className}
                    value={draft.issueType}
                    onValueChange={(value) => set('issueType', value as IssueType)}
                    onBlur={blur('issueType')}
                    placeholder="Select…"
                    options={(Object.keys(ISSUE_TYPE_LABEL) as IssueType[]).map((k) => ({ value: k, label: ISSUE_TYPE_LABEL[k] }))}
                  />
                )}
              </Field>
              <Field label="Priority" required hint={`Dispatch SLA: ${DISPATCH_SLA_MINUTES[draft.priority]} min`}>
                {(p) => (
                  <SelectMenu
                    id={p.id}
                    aria-invalid={p['aria-invalid']}
                    aria-describedby={p['aria-describedby']}
                    className={p.className}
                    value={draft.priority}
                    onValueChange={(value) => set('priority', value as Priority)}
                    options={(Object.keys(PRIORITY_LABEL) as Priority[]).map((k) => ({ value: k, label: PRIORITY_LABEL[k] }))}
                  />
                )}
              </Field>
              <Field label="Description" required error={errors.description} className="sm:col-span-2">
                {(p) => <textarea {...p} rows={4} value={draft.description} onChange={(e) => set('description', e.target.value)} onBlur={blur('description')} />}
              </Field>
            </fieldset>
          </CardBody>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
            <SimulatedBadge label="Saved to this browser only" />
            <div className="flex gap-2">
              <ButtonLink to="/otr" variant="ghost">
                Cancel
              </ButtonLink>
              <Button type="submit" variant="primary">
                Create incident
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </>
  )
}
