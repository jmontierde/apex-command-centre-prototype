import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

/** Last-resort error screen so a rendering bug never leaves a blank page. */
export function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : 'Unknown error'
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-4 text-ink">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-ink-muted">{message}</p>
        <a href="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white">
          Back to Command Centre
        </a>
      </div>
    </div>
  )
}
