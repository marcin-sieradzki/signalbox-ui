import { Dialog, DialogClose } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/** The title asks, and the buttons answer. */
export function SendReplies() {
  return (
    <Dialog
      trigger={<Button>Review replies</Button>}
      title="Send 14 replies?"
      description="The agent wrote these and flagged three for you to read first."
      actions={
        <>
          <DialogClose kind="action">Send all</DialogClose>
          <DialogClose>Not now</DialogClose>
        </>
      }
    />
  )
}

/** A form goes in the middle. While `action` runs the dialog stays open, and an Error it throws shows under the buttons. */
export function RenameRun() {
  return (
    <Dialog
      trigger={<Button>Rename run</Button>}
      title="Rename the run"
      actions={
        <>
          <DialogClose
            kind="action"
            action={async () => {
              await new Promise((done) => setTimeout(done, 800))
            }}
          >
            Save
          </DialogClose>
          <DialogClose>Cancel</DialogClose>
        </>
      }
    >
      <Field label="Name">
        <Input defaultValue="Team trip" />
      </Field>
    </Dialog>
  )
}
