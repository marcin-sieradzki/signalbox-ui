import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'

/** One list, with a choice that is already right for most people. */
export function Room() {
  return (
    <Field label="Room" className="w-full max-w-sm">
      <Select
        name="room"
        defaultValue="quiet"
        items={[
          { value: 'quiet', label: 'Quiet side' },
          { value: 'harbour', label: 'Harbour view' },
          { value: 'lift', label: 'Near the lift' },
          { value: 'family', label: 'Family room' },
          { value: 'top', label: 'Top floor', disabled: true },
        ]}
      />
    </Field>
  )
}

/** Groups with a name, nothing chosen yet, and one that is off. */
export function GroupsAndStates() {
  return (
    <Stack gap={4} className="w-full max-w-sm">
      <Field label="Leaves from" error="Choose where the trip starts.">
        <Select
          placeholder="Choose a station"
          items={[
            {
              label: 'Copenhagen',
              items: [
                { value: 'kh', label: 'Central Station' },
                { value: 'oesterport', label: 'Østerport' },
              ],
            },
            { label: 'Aarhus', items: [{ value: 'ar', label: 'Aarhus H' }] },
          ]}
        />
      </Field>
      <Field label="Class" help="This train has only one." disabled>
        <Select defaultValue="second" items={[{ value: 'second', label: 'Second class' }]} />
      </Field>
    </Stack>
  )
}
