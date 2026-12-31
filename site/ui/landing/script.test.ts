import * as fc from 'fast-check'
import { expect, test } from 'vitest'

import { act, currentStep, runState, stepsOnTheWay, waysToSwitch, type Action, type Run } from '@/lib/signalbox-run'

import { choose, hotels, newTrip, nextMove, opening, timeAfter, type Hotel, type Limits } from './script'

const limits = fc.record({
  ask: fc.boolean(),
  budget: fc.integer({ min: 17, max: 32 }).map((tens) => tens * 10),
  hotel: fc.constantFrom<Hotel>('harbour', 'garden'),
})
const at = '10:43'

/** Lets the agent work until its next move is a person's. */
function work(run: Run, given: Limits): Run {
  for (let moves = 0; moves < 50; moves += 1) {
    const next = nextMove(run, given)
    if (!next) return run
    const outcome = act(run, { ...next.action, at } as Action)
    if (!outcome.ok) throw new Error(`The agent was refused: ${outcome.reason}`)
    run = outcome.run
  }
  throw new Error('The agent never steps')
}

test('whatever a person presses and whenever, the agent is never refused, and the trip can always arrive', () => {
  const press = fc.constantFrom('approve', 'hold', 'release', 'switch-way', 'work', 'step')
  fc.assert(
    fc.property(limits, fc.array(press, { maxLength: 30 }), (given, presses) => {
      let run = newTrip(given)
      const person = (action: object) => {
        run = act(run, { by: 'person', at, ...action } as Action).run
      }
      for (const what of presses) {
        if (what === 'work') run = work(run, given)
        if (what === 'step') {
          const next = nextMove(run, given)
          if (next) {
            const outcome = act(run, { ...next.action, at } as Action)
            expect(outcome.ok).toBe(true)
            run = outcome.run
          }
        }
        if (what === 'approve') person({ do: 'approve', ask: currentStep(run)?.ask?.number ?? 0 })
        if (what === 'hold') person({ do: 'hold' })
        if (what === 'release') person({ do: 'release', hold: run.hold?.number ?? 0 })
        const [way] = waysToSwitch(run)
        if (what === 'switch-way' && way) person({ do: 'switch-way', to: way.id })
      }
      if (run.hold) person({ do: 'release', hold: run.hold.number })
      run = work(run, given)
      if (runState(run) === 'waiting') {
        person({ do: 'approve', ask: currentStep(run)!.ask!.number })
        run = work(run, given)
      }
      expect(runState(run)).toBe('finished')
    }),
  )
})

test('left alone, it books within the budget, and asks first unless it may spend', () => {
  fc.assert(
    fc.property(limits, (given) => {
      const run = work(newTrip(given), given)
      expect(hotels[choose(given)].price).toBeLessThanOrEqual(given.budget)
      expect(stepsOnTheWay(run)[2]?.id).toBe(choose(given))
      expect(runState(run)).toBe(given.ask ? 'waiting' : 'finished')
    }),
  )
})

test('opens as designed: one works, one asks and one is held', () => {
  const { report, trip, refund } = opening()
  expect([report, trip, refund].map(runState)).toEqual(['running', 'waiting', 'held'])
  expect(currentStep(trip)?.ask?.question).toBe('Book Harbour Hotel for three nights?')
  expect(timeAfter(0)).toBe('10:43')
  expect(timeAfter(18 * 60_000)).toBe('11:01')
})
