import { useState } from 'react'
import { SimulatedBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { employeeControlClass } from '@/components/ui/controlClass'
import { ROLE_LABEL } from '@/domain/common'
import { useCommands, useCurrentEmployee, useEmployees } from '@/services/operations'
import { toast } from '@/store/toastStore'
import { usePreferencesStore } from '@/store/preferencesStore'

export function SettingsPage() {
  const employee = useCurrentEmployee()
  const employees = useEmployees()
  const { setEmployee, resetLayout } = usePreferencesStore()
  const commands = useCommands()
  const [confirm, setConfirm] = useState(false)

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="text-sm text-ink-muted">Prototype preferences. Stored in this browser only.</p>
      </div>

      <Card>
        <CardHeader title="Signed-in employee" subtitle="No real authentication. Switch roles to see role-based dashboards." action={<SimulatedBadge label="Mock login" />} />
        <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="settings-employee" className="text-sm text-ink-muted">
            Employee
          </label>
          <SelectMenu
            id="settings-employee"
            value={employee.id}
            onValueChange={setEmployee}
            className={employeeControlClass}
            contentAlign="end"
            options={employees.map((e) => ({ value: e.id, label: `${e.name} · ${ROLE_LABEL[e.role]}` }))}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Dashboard layout" subtitle={`Current role: ${ROLE_LABEL[employee.role]}`} />
        <CardBody className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">Restore the default widgets and order for this role.</p>
          <Button onClick={() => { resetLayout(employee.role); toast.success('Dashboard layout reset.') }}>Reset layout</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Demo data" subtitle="Incidents, work orders and rail telemetry are fictional and saved in localStorage." />
        <CardBody className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">Discard all changes and regenerate the demo dataset with fresh timestamps.</p>
          <Button variant="danger" onClick={() => setConfirm(true)}>
            Reset demo data
          </Button>
        </CardBody>
      </Card>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset all demo data?"
        description="Incidents you created and status changes will be lost."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                commands.resetDemoData()
                setConfirm(false)
                toast.success('Demo data reset.')
              }}
            >
              Reset
            </Button>
          </>
        }
      />
    </div>
  )
}
