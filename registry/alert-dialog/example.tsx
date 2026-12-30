import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

/** The question, what is lost, and a button with the same verb. An agent may open it, but not confirm. */
export function DeleteRun() {
  return (
    <AlertDialog
      trigger={<Button>Delete run</Button>}
      title="Delete Team trip?"
      description="The run and its log go for everyone. This can't be undone."
      confirm="Delete"
      cancel="Keep it"
      onConfirm={() => new Promise((done) => setTimeout(done, 800))}
    />
  )
}
