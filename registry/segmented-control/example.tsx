import { Field } from '@/components/ui/field'
import { SegmentedControl } from '@/components/ui/segmented-control'

/** The same numbers over a different time. */
export function RunsByTime() {
  return (
    <SegmentedControl
      aria-label="Show runs by"
      defaultValue="week"
      options={[
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
      ]}
    />
  )
}

/** In a Field it has a name that everyone can see. */
export function InAField() {
  return (
    <Field label="Whose steps" className="w-full">
      <SegmentedControl
        name="whose"
        defaultValue="all"
        options={[
          { value: 'all', label: 'All' },
          { value: 'you', label: 'You' },
          { value: 'agent', label: 'Agent', disabled: true },
        ]}
      />
    </Field>
  )
}
