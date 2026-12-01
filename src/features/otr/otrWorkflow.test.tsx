import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useOperationsStore } from '@/store/operationsStore'
import { renderApp } from '@/test/renderApp'

describe('OTR → Shop workflow (integration)', () => {
  beforeEach(() => useOperationsStore.getState().resetDemoData())

  it('blocks submission and shows field errors for an empty incident', async () => {
    const { user } = renderApp('/otr/incidents/new')
    await user.click(screen.getByRole('button', { name: 'Create incident' }))
    expect(screen.getByText('Unit number is required.')).toBeInTheDocument()
    expect(screen.getByText('Select the type of issue.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Unit number/)).toHaveAttribute('aria-invalid', 'true')
    expect(useOperationsStore.getState().incidents).toHaveLength(7)
  })

  it('creates an incident, dispatches it and converts it into a linked Shop work order', async () => {
    const { user, router } = renderApp('/otr/incidents/new')

    // 1. Create
    await user.type(screen.getByLabelText(/Unit number/), 'TR-618')
    await user.type(screen.getByLabelText(/Customer/), 'Maple Route Logistics')
    await user.type(screen.getByLabelText(/Driver name/), 'Derek Lowe')
    await user.type(screen.getByLabelText(/Driver phone/), '9055550147')
    await user.type(screen.getByLabelText(/Location/), 'Hwy 401 WB, Milton ON')
    await user.click(screen.getByRole('combobox', { name: /Issue type/ }))
    await user.click(await screen.findByRole('option', { name: 'Tire / wheel' }))
    await user.type(screen.getByLabelText(/Description/), 'Tire blowout on axle 2')
    await user.click(screen.getByRole('button', { name: 'Create incident' }))

    expect(await screen.findByRole('heading', { name: /OTR-1043/ })).toBeInTheDocument()
    const incidentPath = router.state.location.pathname

    // Conversion is not allowed before dispatch
    expect(screen.getByRole('button', { name: 'Transfer to Apex Shop' })).toBeDisabled()

    // 2. Dispatch + update status
    await user.click(screen.getByRole('button', { name: 'Dispatch provider' }))
    await user.click(await screen.findByRole('button', { name: 'Mark provider en route' }))
    expect(screen.getByText(/Status → Provider en route/)).toBeInTheDocument()

    // 3. Convert
    await user.click(screen.getByRole('button', { name: 'Transfer to Apex Shop' }))
    const dialog = await screen.findByRole('dialog', { name: 'Create Apex Shop work order?' })
    await user.click(within(dialog).getByRole('button', { name: 'Create work order' }))

    expect(await screen.findByText('Transferred to Apex Shop')).toBeInTheDocument()
    expect(screen.getByText('WO-2317')).toBeInTheDocument()

    // 4. Work order exists in Shop and links back
    await user.click(screen.getByRole('link', { name: /Open work order in Shop/ }))
    expect(await screen.findByRole('heading', { name: /WO-2317/ })).toBeInTheDocument()
    expect(screen.getByText('Created from roadside incident')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'View incident in OTR' }))
    expect(router.state.location.pathname).toBe(incidentPath)
  })

  it('lists the new incident at the top of the active queue', async () => {
    useOperationsStore.getState().createIncident(
      { unitNumber: 'TR-999', customer: 'Queue Test', driverName: 'Al', driverPhone: '4165550100', location: 'Hwy 1', issueType: 'brakes', description: 'Brakes failing fast', priority: 'critical' },
      'Tester',
    )
    renderApp('/otr?sort=newest')
    const rows = await screen.findAllByRole('row')
    expect(within(rows[1]!).getByText(/TR-999/)).toBeInTheDocument()
  })
})
