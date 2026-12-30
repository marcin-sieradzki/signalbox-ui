import { Field } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

/** It grows as a person writes, so nothing they wrote is out of sight. */
export function Instructions() {
  return (
    <Field label="What should the agent do?" className="w-full">
      <Textarea name="task" defaultValue={'Find a hotel near the office for six people.\nAsk me before you book.'} />
    </Field>
  )
}
