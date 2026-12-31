'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Approval, type ApprovalPress } from '@/components/ui/approval'
import { Stack } from '@/components/ui/stack'
import { Ring } from '@/components/ui/ring'
import { act, createRun, type AgentAction, type Run } from '@/lib/signalbox-run'

const trip = createRun({
  id: 'trip',
  name: 'Team trip',
  path: [
    { id: 'dates', name: 'Find dates' },
    {
      branches: [
        {
          id: 'harbour',
          name: 'Harbour Hotel',
          steps: [{ id: 'harbour', name: 'Harbour Hotel', note: '€182 a night' }],
        },
        { id: 'garden', name: 'Garden Hotel', steps: [{ id: 'garden', name: 'Garden Hotel', note: '€164 a night' }] },
      ],
    },
    { id: 'invites', name: 'Send invites' },
  ],
})
const inbox = createRun({
  id: 'inbox',
  name: 'Inbox',
  path: [
    { id: 'read', name: 'Read the inbox' },
    { id: 'draft', name: 'Draft replies' },
    { id: 'send', name: 'Send', needsPerson: true },
  ],
})

/** What the agent reports, one after the other. In an app these come from your agent. */
const play = (run: Run, ...actions: Pick<AgentAction, 'do'>[]) =>
  actions.reduce((now, action) => act(now, { by: 'agent', at: '10:42', ...action } as AgentAction).run, run)
const start = (step: string) => ({ do: 'start', step }) as const
const finish = (step: string) => ({ do: 'finish', step }) as const
const ask = { do: 'ask', step: 'harbour', question: 'Book Harbour Hotel for three nights?' } as const
const fail = { do: 'fail', step: 'harbour', note: 'The site did not answer' } as const

const atHotel = play(trip, start('dates'), finish('dates'))
const drafting = play(inbox, start('read'), finish('read'), start('draft'))

/** Without anything in the middle the ring says how much is done. The Run waits for a person at Harbour Hotel. */
export function TwoWays() {
  return <Ring run={play(atHotel, ask)} className="w-full" />
}

/** In a narrow place, such as a side panel, the list goes under the ring by itself. */
export function Narrow() {
  return <Ring run={drafting} className="w-full max-w-xs" />
}

/** With an Approval in the middle, a person answers where the Run is. */
export function WithItsApproval() {
  const [run, setRun] = useState(play(atHotel, ask))
  const press = (what: ApprovalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return (
    <Ring run={run} className="w-full">
      <Approval run={run} align="center" onPress={press} />
    </Ring>
  )
}

/** A piece lights up along the ring when its Step starts, and turns to the colour of what is done. */
export function Moving() {
  const [run, setRun] = useState(atHotel)
  const steps = [
    { label: 'Start the booking', next: play(atHotel, start('harbour')) },
    { label: 'Finish the booking', next: play(atHotel, start('harbour'), finish('harbour')) },
    { label: 'Go back', next: atHotel },
  ]
  const at = run === atHotel ? 0 : run.log.length === atHotel.log.length + 1 ? 1 : 2
  return (
    <Stack gap={6} align="start" className="w-full">
      <Ring run={run} className="w-full" />
      <Button onClick={() => setRun(steps[at]!.next)}>{steps[at]!.label}</Button>
    </Stack>
  )
}

/** A Step that failed is crossed out, and the note says why. */
export function Failed() {
  return <Ring run={play(atHotel, start('harbour'), fail)} className="w-full" />
}
