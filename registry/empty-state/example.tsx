import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'

/** It says what will be here, and starts the first one. */
export function NoRuns() {
  return (
    <EmptyState title="No runs yet" level={2} action={<Button kind="action">Start a run</Button>}>
      Start one, and you can follow, hold or approve every step here.
    </EmptyState>
  )
}
