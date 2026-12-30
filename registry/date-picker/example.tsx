import { DatePicker } from '@/components/ui/date-picker'
import { Field } from '@/components/ui/field'
import { Stack } from '@/components/ui/stack'

/** A first and a last day, and a single one. Type them, or open the calendar. */
export function ATrip() {
  return (
    <Stack gap={4} className="w-full max-w-sm">
      <Field label="Stay" help="Three nights at most. The hotel is full on 14 March.">
        <DatePicker
          range
          names={['Check in', 'Check out']}
          name="stay"
          today="2027-03-02"
          min="2027-03-02"
          unavailable={['2027-03-14']}
          maxDays={4}
          defaultValue={['2027-03-09', '2027-03-12']}
        />
      </Field>
      <Field label="Answer by">
        <DatePicker name="deadline" today="2027-03-02" min="2027-03-02" />
      </Field>
    </Stack>
  )
}
