import { ButtonLink } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <EmptyState title="Page not found" description="That screen doesn't exist in this prototype." action={<ButtonLink to="/" variant="primary">Back to Command Centre</ButtonLink>} />
    </div>
  )
}
