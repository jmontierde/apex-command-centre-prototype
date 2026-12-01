import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '@/app/router'

/** Render the full app (real routes, real store) at a given URL. */
export function renderApp(url = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const user = userEvent.setup()
  return { user, router, ...render(<RouterProvider router={router} />) }
}
