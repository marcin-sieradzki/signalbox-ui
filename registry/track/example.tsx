'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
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

/** Down on a phone, across from 640 px. The Run waits for a person at Harbour Hotel. */
export function TwoWays() {
  return <Track run={play(atHotel, ask)} direction={{ base: 'down', sm: 'across' }} className="w-full" />
}

/** Down, for a side panel. */
export function Down() {
  return <Track run={drafting} direction="down" />
}

/** The Train glides along the line to the Run's next Stop. */
export function Moving() {
  const [run, setRun] = useState(atHotel)
  const next = () => setRun(run === atHotel ? play(run, start('harbour'), finish('harbour')) : atHotel)
  return (
    <Stack gap={6} align="start" className="w-full">
      <Track run={run} direction={{ base: 'down', sm: 'across' }} className="w-full" />
      <Button onClick={next}>{run === atHotel ? 'Finish the booking' : 'Go back'}</Button>
    </Stack>
  )
}

/** The Train stops before a Stop that failed, and the note says why. */
export function Failed() {
  return (
    <Track run={play(atHotel, start('harbour'), fail)} direction={{ base: 'down', sm: 'across' }} className="w-full" />
  )
}
