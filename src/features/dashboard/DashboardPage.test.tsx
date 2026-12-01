import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePreferencesStore } from '@/store/preferencesStore'
import { renderApp } from '@/test/renderApp'

describe('dashboard', () => {
  it('shows an entry point for all four applications', () => {
    renderApp('/')
    const apps = screen.getByRole('region', { name: 'Applications' })
    for (const name of ['Apex Shop', 'Apex Rail', 'Apex OTR', 'Apex AI']) {
      expect(within(apps).getByRole('link', { name: new RegExp(name) })).toBeInTheDocument()
    }
  })

  it('changes layout by role and lets a user hide a widget', async () => {
    const { user } = renderApp('/')
    expect(screen.getByText('Needs your attention')).toBeInTheDocument()
    expect(screen.queryByText('Live roadside queue')).not.toBeInTheDocument()

    // Dispatcher layout includes the live roadside queue
    usePreferencesStore.getState().setEmployee('emp_dispatch')
    expect(await screen.findByText('Live roadside queue')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Customize' }))
    await user.click(screen.getByRole('button', { name: 'Hide Live roadside queue' }))
    expect(screen.queryByText('Live roadside queue', { selector: 'h2' })).not.toBeInTheDocument()
    expect(usePreferencesStore.getState().layouts.dispatcher).not.toContain('otrQueue')
  })
})
