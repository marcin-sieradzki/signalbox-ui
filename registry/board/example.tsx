'use client'

import { useState } from 'react'

import { Board } from '@/components/ui/board'
import type { ApprovalPress } from '@/components/ui/approval'
import { act, createRun, type Action, type Run } from '@/lib/signalbox-run'

const doing = (run: Run, ...actions: object[]) =>
  actions.reduce<Run>((now, action) => act(now, { by: 'agent', at: '10:40', ...action } as Action).run, run)
const done = (step: string, say: string) => [
  { do: 'start', step },
  { do: 'finish', step, say },
]

const report = createRun({
  id: 'report',
  name: 'Weekly report',
  path: [
    { id: 'read', name: 'Read sources', note: '4 sources' },
    { id: 'write', name: 'Write report' },
  ],
})
const trip = createRun({
  id: 'trip',
  name: 'Team trip',
  path: [
    { id: 'dates', name: 'Find dates' },
    { id: 'compare', name: 'Compare hotels' },
    {
      branches: [
        {
          id: 'harbour',
          name: 'Harbour Hotel',
          steps: [{ id: 'harbour', name: 'Harbour Hotel', note: '€182 a night', needsPerson: true }],
        },
        {
          id: 'garden',
          name: 'Garden Hotel',
          steps: [{ id: 'garden', name: 'Garden Hotel', note: '€164 a night', needsPerson: true }],
        },
      ],
    },
    { id: 'invites', name: 'Send invites' },
  ],
})
const refund = createRun({
  id: 'refund',
  name: 'Refund check',
  path: [
    { id: 'order', name: 'Check the order' },
    { id: 'pay', name: 'Pay the refund', needsPerson: true },
  ],
})

const start = [
  doing(report, { do: 'start', step: 'read' }),
  doing(trip, ...done('dates', 'Found dates that suit all six people'), ...done('compare', 'Compared three hotels'), {
    do: 'ask',
    step: 'harbour',
    question: 'Book Harbour Hotel for three nights?',
    note: 'Free cancellation until 4 March',
  }),
  doing(refund, ...done('order', 'Found the order'), { by: 'person', do: 'hold' }),
]

/** Three agents at work. The Board opens at the one that needs a person. */
export function ThreeRuns() {
  const [runs, setRuns] = useState(start)
  const press = (what: ApprovalPress, run: Run) => {
    const outcome = act(run, { ...what, at: '10:43' })
    let next = outcome.run
    // After a Switch way this agent asks about the other hotel.
    if (outcome.ok && what.do === 'switch-way') {
      next = doing(next, {
        do: 'ask',
        step: what.to,
        question: `Book ${what.to === 'garden' ? 'Garden' : 'Harbour'} Hotel for three nights?`,
      })
    }
    setRuns(runs.map((one) => (one.id === run.id ? next : one)))
    return outcome.ok ? undefined : outcome.reason
  }
  return <Board runs={runs} onPress={press} label="Agents at work" className="w-full" />
}
