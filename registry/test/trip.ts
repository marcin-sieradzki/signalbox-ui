import { act, createRun, type Action, type Run } from '@/lib/signalbox-run'

/** A sample Run for tests: a team trip, with two hotels to choose from. */
export const trip = createRun({
  id: 'trip',
  name: 'Team trip',
  path: [
    { id: 'dates', name: 'Find dates' },
    { id: 'hotels', name: 'Compare hotels' },
    {
      branches: [
        {
          id: 'harbour',
          name: 'Harbour Hotel',
          stops: [{ id: 'book-harbour', name: 'Harbour Hotel', note: '€182 a night', needsPerson: true }],
        },
        {
          id: 'garden',
          name: 'Garden Hotel',
          stops: [{ id: 'book-garden', name: 'Garden Hotel', note: '€164 a night', needsPerson: true }],
        },
      ],
    },
    { id: 'invites', name: 'Send invites' },
  ],
})

type Without<T> = T extends unknown ? Omit<T, 'at'> : never

/** Does each action in turn, and stops at one that is refused. */
export const after = (run: Run, ...actions: Without<Action>[]) =>
  actions.reduce((now, action, index) => {
    const outcome = act(now, { ...action, at: `10:${40 + index}` } as Action)
    if (!outcome.ok) throw new Error(outcome.reason)
    return outcome.run
  }, run)

const work = (stop: string) => [
  { by: 'agent', do: 'start', stop } as const,
  { by: 'agent', do: 'finish', stop } as const,
]
export const waiting = after(trip, ...work('dates'), ...work('hotels'), {
  by: 'agent',
  do: 'ask',
  stop: 'book-harbour',
  question: 'Book Harbour Hotel for three nights?',
})
const approved = after(
  waiting,
  { by: 'person', do: 'approve', ask: 1 },
  { by: 'agent', do: 'start', stop: 'book-harbour' },
)
export const failed = after(approved, {
  by: 'agent',
  do: 'fail',
  stop: 'book-harbour',
  note: 'The hotel site did not answer',
})
export const rerouted = after(waiting, { by: 'person', do: 'reroute', to: 'garden' })
export const booked = after(approved, { by: 'agent', do: 'finish', stop: 'book-harbour' })
export const arrived = after(booked, ...work('invites'))
