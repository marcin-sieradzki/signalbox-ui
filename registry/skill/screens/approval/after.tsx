import { useState } from 'react'

import { Signal, type SignalPress } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { Track } from '@/components/ui/track'
import { act, createRun, type Run } from '@/lib/signalbox-run'

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// In your app the agent's server sends these, and checks the approval once more before it pays.
const planned = createRun({
  id: 'refund',
  name: 'Refund for Anna Berg',
  path: [
    { id: 'order', name: 'Read the order' },
    { id: 'reason', name: 'Check the reason' },
    { id: 'pay', name: 'Pay the refund', note: '€40', needsPerson: true },
  ],
})
const waiting = (['order', 'reason'] as const).reduce<Run>((run, stop) => {
  const started = act(run, { by: 'agent', do: 'start', stop, at: now() }).run
  return act(started, { by: 'agent', do: 'finish', stop, at: now() }).run
}, planned)
const asking = act(waiting, {
  by: 'agent',
  do: 'ask',
  stop: 'pay',
  question: 'Pay €40 back to Anna Berg?',
  note: "The order came two weeks late. A refund can't be taken back.",
  at: now(),
}).run

export function Refund() {
  const [run, setRun] = useState(asking)
  const press = (what: SignalPress) => {
    const outcome = act(run, { ...what, at: now() })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return (
    <Stack render={<main />} gap={6} className="bg-page p-6 font-text text-ink">
      <h1 className="text-2xl">Refund for Anna Berg</h1>
      <Track run={run} direction={{ base: 'down', sm: 'across' }} />
      <Signal run={run} onPress={press} />
    </Stack>
  )
}
