import { act, createRun, currentStep, type Action, type AgentAction, type Run } from '@/lib/signalbox-run'

export type Hotel = 'harbour' | 'garden'
/** What the agent may do. It reads them from the controls on the page when it starts a trip. */
export type Limits = { ask: boolean; budget: number; hotel: Hotel }
export type RunId = 'report' | 'trip' | 'refund'

export const firstLimits: Limits = { ask: true, budget: 200, hotel: 'harbour' }
export const hotels = {
  harbour: { name: 'Harbour Hotel', price: 182, note: 'free cancellation until 4 March' },
  garden: { name: 'Garden Hotel', price: 164, note: '12 minutes further by metro' },
}
const other = (hotel: Hotel): Hotel => (hotel === 'harbour' ? 'garden' : 'harbour')

/** The usual hotel, or the other one if only that is within the budget. */
export const choose = ({ budget, hotel }: Limits): Hotel =>
  hotels[hotel].price > budget && hotels[other(hotel)].price <= budget ? other(hotel) : hotel

export const whyChosen = (limits: Limits) => {
  const hotel = choose(limits)
  return [
    'Three hotels had six free rooms.',
    hotel === limits.hotel
      ? `${hotels[hotel].name} is your usual one, and fits your €${limits.budget} a night.`
      : `${hotels[limits.hotel].name} is your usual one, but costs more than your €${limits.budget} a night.`,
    'Harbour Hotel is the closest and can be cancelled. Garden Hotel costs less but is 12 minutes further by metro.',
  ].join(' ')
}

const book = (hotel: Hotel, { ask }: Limits) => ({
  id: hotel,
  name: hotels[hotel].name,
  steps: [{ id: hotel, name: hotels[hotel].name, note: `€${hotels[hotel].price} a night`, needsPerson: ask }],
})

export const newTrip = (limits: Limits) =>
  createRun({
    id: 'trip',
    name: 'Team trip',
    path: [
      { id: 'dates', name: 'Find dates' },
      { id: 'compare', name: 'Compare hotels' },
      // A Run takes the first way until a person changes it.
      { branches: [book(choose(limits), limits), book(other(choose(limits)), limits)] },
      { id: 'invites', name: 'Send invites' },
    ],
  })
const newReport = () =>
  createRun({
    id: 'report',
    name: 'Weekly report',
    path: [
      { id: 'read', name: 'Read sources', note: '4 sources' },
      { id: 'write', name: 'Write report' },
      { id: 'share', name: 'Share it' },
    ],
  })
const newRefund = () =>
  createRun({
    id: 'refund',
    name: 'Refund check',
    path: [
      { id: 'order', name: 'Check the order' },
      { id: 'pay', name: 'Pay the refund', note: '€48', needsPerson: true },
    ],
  })

/** What each step takes and what the Log says about it. */
const steps: Record<string, { start?: string; done: string; takes: number }> = {
  dates: { done: 'Found dates that suit all six people', takes: 1600 },
  compare: { done: 'Compared three hotels', takes: 1600 },
  harbour: { start: 'Books Harbour Hotel', done: 'Booked Harbour Hotel', takes: 1800 },
  garden: { start: 'Books Garden Hotel', done: 'Booked Garden Hotel', takes: 1800 },
  invites: { done: 'Sent six invites', takes: 1600 },
  read: { done: 'Read 4 sources', takes: 7000 },
  write: { done: 'Wrote the report', takes: 7000 },
  share: { done: 'Shared the report', takes: 3000 },
  order: { done: 'Found the order', takes: 1600 },
  pay: { start: 'Pays the refund', done: 'Paid €48 back', takes: 1800 },
}

type Untimed<T> = T extends unknown ? Omit<T, 'at'> : never
/** What the agent does next, and how long it waits before that. Nothing while the next move is a person's. */
export function nextMove(run: Run, { budget }: Limits): { action: Untimed<AgentAction>; after: number } | undefined {
  const step = currentStep(run)
  if (!step || step.state === 'waiting' || step.state === 'failed') return
  const { id, state } = step
  // Work that has begun is finished, also while the Run is held.
  if (state === 'running') {
    return { action: { by: 'agent', do: 'finish', step: id, say: steps[id]?.done }, after: steps[id]?.takes ?? 0 }
  }
  if (run.hold) return
  if (!step.needsPerson || step.ask?.approved) {
    return { action: { by: 'agent', do: 'start', step: id, say: steps[id]?.start }, after: 700 }
  }
  if (id === 'pay') {
    const ask = { question: 'Pay €48 back to the customer?', note: 'For one damaged mug' }
    return { action: { by: 'agent', do: 'ask', step: id, ...ask, say: 'Asks to pay €48 back' }, after: 900 }
  }
  const { name, price, note } = hotels[id as Hotel]
  return {
    action: {
      by: 'agent',
      do: 'ask',
      step: id,
      question: `Book ${name} for three nights?`,
      note: `€${price} a night${price > budget ? `, more than your €${budget}` : ''}, ${note}`,
      say: `Asks to book ${name}`,
    },
    after: 900,
  }
}

const play = (run: Run, at: string, moves: number) => {
  for (let move = 0; move < moves; move += 1) {
    const next = nextMove(run, firstLimits)
    if (next) run = act(run, { ...next.action, at } as Action).run
  }
  return run
}

/** Where the page opens: one agent works, one asks and one is held. */
export function opening(): Record<RunId, Run> {
  const refund = play(newRefund(), '10:11', 2)
  return {
    report: play(newReport(), '10:38', 1),
    trip: play(play(play(newTrip(firstLimits), '10:40', 2), '10:41', 2), '10:42', 1),
    refund: act(refund, { by: 'person', do: 'hold', at: '10:12' }).run,
  }
}

/** The same Runs, with the trip from its start. */
export const again = (limits: Limits): Record<RunId, Run> => ({ ...opening(), trip: newTrip(limits) })

/** The time on the page. It is part of the sample, so the Log goes on from where it opens. */
export const timeAfter = (ms: number) => {
  const minutes = 10 * 60 + 43 + Math.floor(ms / 60_000)
  return `${Math.floor(minutes / 60) % 24}:${`${minutes % 60}`.padStart(2, '0')}`
}
