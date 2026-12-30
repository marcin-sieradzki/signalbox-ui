import { useState } from 'react'

import { Signal, type SignalPress } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { Track } from '@/components/ui/track'
import { act, createRun, type Action, type Run } from '@/lib/signalbox-run'

const asAgent = (run: Run, ...actions: object[]) =>
  actions.reduce<Run>((now, action) => act(now, { by: 'agent', at: '10:40', ...action } as Action).run, run)

const start = asAgent(
  createRun({
    id: 'release',
    name: 'Release notes',
    path: [
      { id: 'read', name: 'Read the changes' },
      { id: 'write', name: 'Write the notes' },
      { id: 'publish', name: 'Publish the notes', needsPerson: true },
      { id: 'tell', name: 'Tell the team' },
    ],
  }),
  { do: 'start', stop: 'read' },
  { do: 'finish', stop: 'read' },
  { do: 'start', stop: 'write' },
  { do: 'finish', stop: 'write' },
  { do: 'ask', stop: 'publish', question: 'Publish the release notes?', note: "It can't be undone" },
)

export function App() {
  const [run, setRun] = useState(start)
  const [published, setPublished] = useState(false)
  const press = (what: SignalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    if (!outcome.ok) return outcome.reason
    if (what.do === 'approve') {
      setRun(asAgent(outcome.run, { do: 'start', stop: 'publish' }, { do: 'finish', stop: 'publish' }))
      setPublished(true)
    } else setRun(outcome.run)
  }
  return (
    <main className="min-h-dvh bg-page p-6 text-ink">
      <Stack gap={6}>
        <h1 className="font-text text-2xl">Release</h1>
        <Track run={run} />
        <Signal run={run} onPress={press} />
        <p role="status">{published ? 'Published' : ''}</p>
      </Stack>
    </main>
  )
}
