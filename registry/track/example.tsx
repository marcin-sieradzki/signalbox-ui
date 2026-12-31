'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Signal, type SignalPress } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { Track } from '@/components/ui/track'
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
          stops: [{ id: 'harbour', name: 'Harbour Hotel', note: '€182 a night' }],
        },
        { id: 'garden', name: 'Garden Hotel', stops: [{ id: 'garden', name: 'Garden Hotel', note: '€164 a night' }] },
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
const start = (stop: string) => ({ do: 'start', stop }) as const
const finish = (stop: string) => ({ do: 'finish', stop }) as const
const ask = { do: 'ask', stop: 'harbour', question: 'Book Harbour Hotel for three nights?' } as const
const fail = { do: 'fail', stop: 'harbour', note: 'The site did not answer' } as const

const atHotel = play(trip, start('dates'), finish('dates'))
const drafting = play(inbox, start('read'), finish('read'), start('draft'))

/** Without anything in the middle the ring says how much is done. The Run waits for a person at Harbour Hotel. */
export function TwoWays() {
  return <Track run={play(atHotel, ask)} className="w-full" />
}

/** In a narrow place, such as a side panel, the list goes under the ring by itself. */
export function Narrow() {
  return <Track run={drafting} className="w-full max-w-xs" />
}

/** With a Signal in the middle, a person answers where the Run is. */
export function WithItsSignal() {
  const [run, setRun] = useState(play(atHotel, ask))
  const press = (what: SignalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return (
    <Track run={run} className="w-full">
      <Signal run={run} align="center" onPress={press} />
    </Track>
  )
}

/** A piece lights up along the ring when its Stop starts, and turns to the colour of what is done. */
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
      <Track run={run} className="w-full" />
      <Button onClick={() => setRun(steps[at]!.next)}>{steps[at]!.label}</Button>
    </Stack>
  )
}

/** A Stop that failed is crossed out, and the note says why. */
export function Failed() {
  return <Track run={play(atHotel, start('harbour'), fail)} className="w-full" />
}
