import { Stack } from '@/components/ui/stack'
import { Switch } from '@/components/ui/switch'

/** What each agent may do. A change counts right away, with nothing to save. */
export function WhatAnAgentMayDo() {
  return (
    <Stack gap={0} className="w-full">
      <Switch defaultChecked help="Agents stop and wait for your yes.">
        Ask before spending
      </Switch>
      <Switch>Send invites without asking</Switch>
      <Switch defaultChecked disabled help="Your company chose this.">
        Keep a log
      </Switch>
    </Stack>
  )
}
