import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

/** It says what happened, why, and what to do. */
export function Problem() {
  return (
    <Alert kind="problem" title="Run stopped" action={<Button>Try another way</Button>}>
      The hotel site did not answer. Nothing was paid.
    </Alert>
  )
}

/** Good news stays quiet. */
export function Done() {
  return (
    <Alert kind="done" title="Finished">
      Six invites sent.
    </Alert>
  )
}

/** For what a person should know before they start. */
export function Note() {
  return (
    <Alert kind="note" title="This run is shared">
      Anna and Jonas can hold it too.
    </Alert>
  )
}
