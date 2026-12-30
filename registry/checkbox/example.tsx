import { Checkbox } from '@/components/ui/checkbox'
import { Stack } from '@/components/ui/stack'

/** Each one is a yes or a no of its own. */
export function TwoChoices() {
  return (
    <Stack gap={0}>
      <Checkbox name="mail" defaultChecked>
        Email me when a run stops
      </Checkbox>
      <Checkbox name="summary" help="Every Friday at 16:00.">
        Send a summary of the week
      </Checkbox>
    </Stack>
  )
}

/** Partly checked, for one that stands for several. */
export function PartlyChecked() {
  return <Checkbox defaultChecked="indeterminate">All notifications</Checkbox>
}

/** One that has to be checked says so when it isn't. */
export function WithAnError() {
  return (
    <Checkbox name="terms" error="Check this to go on.">
      I have read what the agent may do
    </Checkbox>
  )
}
