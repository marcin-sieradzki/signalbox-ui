import { Field } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'

/** One is chosen from the start, so there is always an answer. */
export function WhenToRun() {
  return (
    <Field label="When to run">
      <RadioGroup
        name="when"
        defaultValue="now"
        options={[
          { value: 'now', label: 'Run now' },
          { value: 'tonight', label: 'Run tonight' },
          { value: 'monday', label: 'Run on Monday', disabled: true },
        ]}
      />
    </Field>
  )
}
