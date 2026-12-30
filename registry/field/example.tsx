import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/** The help is read out after the label, so say there what the label leaves open. */
export function WithHelp() {
  return (
    <Field label="Run name" help="You see it on the Board and in the Log." className="w-full">
      <Input name="run" defaultValue="Weekly report" />
    </Field>
  )
}

/** An error from your own code shows at once, and is read out with the control. */
export function WithAnError() {
  return (
    <Field label="Copy to" error="This address has no @. Write one like anna@example.com." className="w-full">
      <Input name="copy" type="email" defaultValue="anna.example.com" />
    </Field>
  )
}
