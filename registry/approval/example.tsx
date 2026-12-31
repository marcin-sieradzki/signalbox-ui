'use client'

import { createAgent } from '@ui-sdk/react/agent'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Approval, type ApprovalPress } from '@/components/ui/approval'
import { Stack } from '@/components/ui/stack'
import { act, createRun, type Action, type Run } from '@/lib/signalbox-run'

const at = '10:42'
/** A Run that asks at its first Step. */
const asking = (id: string, name: string, step: string, question: string, note: string) => {
  const run = createRun({ id, name, path: [{ id: 'first', name: step, needsPerson: true }] })
  return act(run, { by: 'agent', do: 'ask', step: 'first', question, note, at }).run
}
const trip = asking(
  'trip',
  'Team trip',
  'Harbour Hotel',
  'Book Harbour Hotel for three nights?',
  '€182 a night, free cancellation until 4 March',
)
const refund = asking(
  'refund',
  'Refund check',
  'Pay the refund',
  'Pay €40 back to Anna?',
  'The order came two weeks late',
)
const report = createRun({ id: 'report', name: 'Weekly report', path: [{ id: 'read', name: 'Read four sources' }] })
const doing = (run: Run, ...actions: object[]) =>
  actions.reduce<Run>((now, action) => act(now, { by: 'agent', at, ...action } as Action).run, run)
const twoHotels = doing(
  createRun({
    id: 'hotels',
    name: 'Team trip',
    path: [
      {
        branches: [
          {
            id: 'harbour',
            name: 'Harbour Hotel',
            steps: [{ id: 'harbour', name: 'Harbour Hotel', needsPerson: true }],
          },
          { id: 'garden', name: 'Garden Hotel', steps: [{ id: 'garden', name: 'Garden Hotel', needsPerson: true }] },
        ],
      },
    ],
  }),
  { do: 'ask', step: 'harbour', question: 'Book Harbour Hotel for three nights?' },
)
const reading = doing(report, { do: 'start', step: 'read' })

/** Approve it, or hold it and release it. */
export function Asking() {
  const [run, setRun] = useState(trip)
  const press = (what: ApprovalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return <Approval run={run} onPress={press} className="w-full" />
}

/** With another way to go, a person can send the Run there until work on this one starts. */
export function AnotherWay() {
  const [run, setRun] = useState(twoHotels)
  const press = (what: ApprovalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return <Approval run={run} onPress={press} className="w-full" />
}

/** A Hold lets the Step at work finish, and says so. */
export function HeldWhileRunning() {
  return <Approval run={doing(reading, { by: 'person', do: 'hold' })} onPress={() => undefined} className="w-full" />
}

/** After a Step failed there is nothing left to approve or hold. */
export function Failed() {
  const run = doing(reading, { do: 'fail', step: 'read', note: 'One source asks for a password. Nothing was sent.' })
  return <Approval run={run} onPress={() => undefined} className="w-full" />
}

/** An agent may hold. When it tries to approve, `allow` asks a person, and only a yes lets it through. */
export function WithAnAgent() {
  const [run, setRun] = useState(refund)
  const [question, setQuestion] = useState<{ text: string; answer: (yes: boolean) => void }>()
  // Made before the Approval is drawn, because an agent only hears of what comes after it.
  const [agent] = useState(() => {
    const askThePerson = (text: string) =>
      new Promise<boolean>((resolve) => {
        const answer = (yes: boolean) => {
          setQuestion(undefined)
          resolve(yes)
        }
        setQuestion({ text, answer })
      })
    return createAgent({ allow: (step) => (step.confirm ? askThePerson(step.confirm) : true) })
  })

  const press = (what: ApprovalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  const letAgentApprove = () => {
    void agent.act({ steps: [{ ref: 'Approve Pay the refund, Refund check', action: 'press' }] })
  }
  return (
    <Stack gap={6} className="w-full">
      <Approval run={run} onPress={press} />
      {question ? (
        <Stack gap={3} className="border-t border-line pt-6 font-text text-sm text-ink">
          <p role="status">The agent wants to press a button. {question.text}</p>
          <Stack direction="across" gap={3}>
            <Button onClick={() => question.answer(true)}>Yes, let it</Button>
            <Button onClick={() => question.answer(false)}>No</Button>
          </Stack>
        </Stack>
      ) : (
        <Button onClick={letAgentApprove} className="self-start">
          Let the agent try to approve
        </Button>
      )}
    </Stack>
  )
}
