import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/renderApp'

describe('command palette', () => {
  it('opens with Ctrl+K, searches across apps and navigates on Enter', async () => {
    const { user, router } = renderApp('/')
    await user.keyboard('{Control>}k{/Control}')
    const input = await screen.findByRole('combobox', { name: 'Search the Command Centre' })
    await user.type(input, 'OTR-1039')
    expect(screen.getByRole('option', { name: /OTR-1039 · TR-204/ })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/otr/incidents/inc_1039')
    expect(screen.queryByRole('combobox', { name: 'Search the Command Centre' })).not.toBeInTheDocument()
  })
})
