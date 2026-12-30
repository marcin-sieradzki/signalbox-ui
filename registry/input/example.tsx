import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/** In a Field, which gives it its name. */
export function InAField() {
  return (
    <Field label="City" className="w-full">
      <Input name="city" autoComplete="address-level2" placeholder="Copenhagen" />
    </Field>
  )
}

/** Switched off, it can't be changed and isn't sent. */
export function SwitchedOff() {
  return (
    <Field label="Account" help="Your company chose this." disabled className="w-full">
      <Input name="account" defaultValue="Team travel" />
    </Field>
  )
}
