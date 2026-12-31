import * as fc from 'fast-check'
import { describe, expect, test } from 'vitest'

import { act, createRun, currentStep, isParting, runState, stepsOnTheWay, waysToSwitch } from './run.ts'
import type { Action, Run, Step } from './run.ts'

const at = '10:42'
const trip = () =>
  createRun({
    id: 'trip',
    name: 'Team trip',
    path: [
      { id: 'dates', name: 'Find dates' },
      {
        branches: [
          { id: 'harbour', name: 'Harbour Hotel', steps: [{ id: 'book-h', name: 'Harbour Hotel', needsPerson: true }] },
          { id: 'garden', name: 'Garden Hotel', steps: [{ id: 'book-g', name: 'Garden Hotel', needsPerson: true }] },
        ],
      },
      { id: 'invites', name: 'Send invites' },
    ],
  })

const agent = (what: 'start' | 'finish' | 'fail', step: string): Action => ({ by: 'agent', do: what, step, at })
const ask = (step: string, question = 'Book it?'): Action => ({ by: 'agent', do: 'ask', step, question, at })
const approve = (number: number): Action => ({ by: 'person', do: 'approve', ask: number, at })
const hold: Action = { by: 'person', do: 'hold', at }
const release = (number: number): Action => ({ by: 'person', do: 'release', hold: number, at })
const switchWay = (to: string): Action => ({ by: 'person', do: 'switch-way', to, at })

/** Does all of it, and stops at the first refusal. */
const after = (...actions: Action[]) =>
  actions.reduce((run, action) => {
    const outcome = act(run, action)
    if (!outcome.ok) throw new Error(outcome.reason)
    return outcome.run
  }, trip())
const reason = (run: Run, action: Action) => {
  const outcome = act(run, action)
  if (!outcome.ok) expect(outcome.run).toBe(run)
  return outcome.ok ? undefined : outcome.reason
}
const allSteps = (run: Run): Step[] =>
  run.path.flatMap((part) => (isParting(part) ? part.branches.flatMap(({ steps }) => steps) : part))
const states = (run: Run) => Object.fromEntries(allSteps(run).map(({ id, state }) => [id, state]))

const atHotel = [agent('start', 'dates'), agent('finish', 'dates'), ask('book-h')]

test('a Run from start to the end, with its Log', () => {
  const waiting = after(...atHotel)
  expect(runState(waiting)).toBe('waiting')
  const run = after(...atHotel, approve(1), agent('start', 'book-h'), agent('finish', 'book-h'))
  expect(states(run)).toEqual({ dates: 'done', 'book-h': 'done', 'book-g': 'skipped', invites: 'planned' })
  const finished = [agent('start', 'invites'), agent('finish', 'invites')].reduce(
    (now, next) => act(now, next).run,
    run,
  )
  expect(runState(finished)).toBe('finished')
  expect(finished.log.map(({ by, what }) => `${by}: ${what}`)).toEqual([
    'agent: Started Find dates',
    'agent: Finished Find dates',
    'agent: Book it?',
    'person: Approved Harbour Hotel',
    'agent: Started Harbour Hotel',
    'agent: Finished Harbour Hotel',
    'agent: Started Send invites',
    'agent: Finished Send invites',
  ])
  expect(reason(finished, hold)).toBe('The run has already finished.')
})

test('an Approve answers one Ask, so a new price needs a new one', () => {
  const run = after(...atHotel, approve(1), ask('book-h', 'Book it for €210?'))
  expect(runState(run)).toBe('waiting')
  expect(reason(run, agent('start', 'book-h'))).toBe('Harbour Hotel needs an approval first.')
  expect(reason(run, approve(1))).toBe('What is asked has changed since this was shown.')
  expect(reason(act(run, approve(2)).run, approve(2))).toBe('Harbour Hotel is already approved.')
})

test('a Hold lets running work finish, and stops the next Step', () => {
  const run = after(agent('start', 'dates'), hold, agent('finish', 'dates'), ask('book-h'), approve(1))
  expect(runState(run)).toBe('held')
  expect(reason(run, agent('start', 'book-h'))).toBe('The run is held.')
  expect(reason(run, hold)).toBe('The run is already held.')
  expect(reason(act(run, release(1)).run, agent('start', 'book-h'))).toBeUndefined()
})

test('a late Release does not end a Hold placed after it', () => {
  expect(reason(after(hold, release(1), hold), release(1))).toBe('The run was held again after this was shown.')
})

test('a Switch way drops the Approve, and can be taken back until work starts', () => {
  const run = after(...atHotel, approve(1), switchWay('garden'))
  expect(states(run)).toMatchObject({ 'book-h': 'skipped', 'book-g': 'planned' })
  expect(reason(run, switchWay('garden'))).toBe('The run already goes by Garden Hotel.')
  const back = act(run, switchWay('harbour')).run
  expect(states(back)).toMatchObject({ 'book-h': 'planned', 'book-g': 'skipped' })
  expect(reason(back, agent('start', 'book-h'))).toBe('Harbour Hotel needs an approval first.')
})

test('a failed Step leaves the other way open, and closes its own', () => {
  const failed = after(...atHotel, approve(1), agent('start', 'book-h'), agent('fail', 'book-h'))
  expect(runState(failed)).toBe('failed')
  expect(waysToSwitch(failed).map(({ id }) => id)).toEqual(['garden'])
  const switched = act(failed, switchWay('garden')).run
  expect(runState(switched)).toBe('running')
  expect(states(switched)).toMatchObject({ 'book-h': 'failed', 'book-g': 'planned' })
  expect(reason(switched, switchWay('harbour'))).toBe('Harbour Hotel has already failed.')
})

test('a Switch way is refused once work on the way has started', () => {
  const run = after(...atHotel, approve(1), agent('start', 'book-h'))
  expect(waysToSwitch(run)).toEqual([])
  expect(reason(run, switchWay('garden'))).toBe('Work on Harbour Hotel has already started.')
})

test('an id used twice is an error', () => {
  const twice = { id: 'a', name: 'A' }
  expect(() => createRun({ id: 'x', name: 'X', path: [twice, twice] })).toThrow('uses the id "a" twice')
})

// The rules of model/run.tla.ts, on this code: any plan, any order of actions, late ones included.
describe('the checked rules hold for any Run', () => {
  const plan = fc
    .array(fc.oneof(fc.boolean(), fc.array(fc.array(fc.boolean(), { maxLength: 2 }), { minLength: 1, maxLength: 3 })), {
      minLength: 1,
      maxLength: 4,
    })
    .map((parts) => {
      let count = 0
      const step = (needsPerson: boolean) => ({ id: `s${(count += 1)}`, name: `Step ${count}`, needsPerson })
      return createRun({
        id: 'run',
        name: 'Run',
        path: parts.map((part, i) =>
          typeof part === 'boolean'
            ? step(part)
            : { branches: part.map((steps, j) => ({ id: `b${i}${j}`, name: `Way ${i}${j}`, steps: steps.map(step) })) },
        ),
      })
    })
  type Move = { do: Action['do'] | 'next'; by: 'person' | 'agent'; pick: number; late: boolean }
  // Half the moves are the one that takes the Run on, so that many Runs get far.
  const move: fc.Arbitrary<Move> = fc.record({
    do: fc.oneof(
      fc.constant('next' as const),
      fc.constantFrom<Action['do'][]>(
        'ask',
        'start',
        'finish',
        'fail',
        'approve',
        'hold',
        'release',
        'switch-way',
        'switch-way',
        'fail',
      ),
    ),
    by: fc.constantFrom('person', 'agent'),
    pick: fc.nat(20),
    late: fc.boolean(),
  })
  const takesItOn = (run: Run): Move => {
    const step = currentStep(run)
    const approved = !step?.needsPerson || step.ask?.approved
    const what =
      step?.state === 'waiting' ? 'approve' : step?.state === 'running' ? 'finish' : approved ? 'start' : 'ask'
    return { do: run.hold ? 'release' : what, by: 'person', pick: 0, late: false }
  }
  const toAction = (run: Run, move: Move): Action => {
    const { do: what, by, pick, late } = move.do === 'next' ? takesItOn(run) : move
    const step = late ? allSteps(run)[pick % Math.max(1, allSteps(run).length)]?.id : currentStep(run)?.id
    const ways = run.path.flatMap((part) => (isParting(part) ? part.branches.map(({ id }) => id) : []))
    return {
      do: what,
      by: ['ask', 'start', 'finish', 'fail'].includes(what) && !late ? 'agent' : by,
      at,
      step: step ?? 'none',
      question: 'Go?',
      ask: late ? pick % (run.asks + 1) : run.asks,
      hold: late ? pick % (run.holds + 1) : run.holds,
      to: ways[pick % Math.max(1, ways.length)] ?? 'none',
    } as unknown as Action
  }

  /** Any change to a Run that was given out is now an error. */
  const freeze = <T>(value: T): T => {
    if (typeof value === 'object' && value && !Object.isFrozen(value))
      Object.values(Object.freeze(value)).forEach(freeze)
    return value
  }

  test('through every step', () => {
    const seen = { approved: 0, switched: 0, finished: 0, failed: 0 }
    fc.assert(
      fc.property(plan, fc.array(move, { minLength: 10, maxLength: 40, size: 'max' }), (first, moves) => {
        let run = freeze(first)
        const approved = new Set<number>()
        const starts = new Map<string, number>()
        for (const next of moves) {
          const before = run
          const action = toAction(before, next)
          const outcome = act(before, action)
          run = freeze(outcome.run)
          if (!outcome.ok) {
            expect(run).toBe(before)
            expect(outcome.reason).toMatch(/\w.*\.$/)
            continue
          }
          expect(run.log).toHaveLength(before.log.length + 1)
          expect(run.log.at(-1)).toBe(outcome.entry)

          // Only a person approves, releases and switches, and only the agent works.
          if (['approve', 'release', 'switch-way'].includes(action.do)) expect(action.by).toBe('person')
          else if (action.do !== 'hold') expect(action.by).toBe('agent')
          if (action.do === 'approve') {
            approved.add(action.ask)
            seen.approved += 1
          }

          const old = new Map(allSteps(before).map((step) => [step.id, step]))
          for (const step of allSteps(run)) {
            const was = old.get(step.id)!
            if (step.state !== 'running' || was.state === 'running') continue
            // Nothing starts unapproved, while held, or twice.
            if (was.needsPerson || was.ask) expect(approved.has(was.ask?.number ?? 0)).toBe(true)
            expect(before.hold).toBeUndefined()
            starts.set(step.id, (starts.get(step.id) ?? 0) + 1)
            expect(starts.get(step.id)).toBe(1)
          }

          // A Hold ends only with its own Release.
          if (before.hold && !run.hold) expect(action).toMatchObject({ do: 'release', hold: before.hold.number })

          // A Switch way changes the way, and never onto one that failed.
          if (action.do === 'switch-way') {
            seen.switched += 1
            const branch = run.path
              .flatMap((part) => (isParting(part) ? part.branches : []))
              .find(({ id }) => id === action.to)
            expect(stepsOnTheWay(run)).toEqual(expect.arrayContaining(branch!.steps))
            for (const step of branch!.steps) {
              expect(step.state).toBe('planned')
              expect(old.get(step.id)!.state).not.toBe('failed')
            }
            expect(run.path).not.toEqual(before.path)
          }

          // No work is under way or finished on a way the Run has left.
          const onTheWay = new Set(stepsOnTheWay(run).map(({ id }) => id))
          for (const step of allSteps(run)) {
            const right = onTheWay.has(step.id)
              ? step.state !== 'skipped'
              : ['planned', 'skipped', 'failed'].includes(step.state)
            const asks = Boolean(step.ask && !step.ask.approved)
            // One expect for each Step at each step takes seconds.
            if (!right || asks !== (step.state === 'waiting')) expect.fail(`${step.name} is ${step.state}`)
          }

          // A Run that hasn't ended has a way on.
          const state = runState(run)
          if (state === 'running') expect(['planned', 'running']).toContain(currentStep(run)?.state)
          if (state === 'finished') seen.finished += 1
          if (state === 'failed') seen.failed += 1
        }
      }),
      { numRuns: 1000, seed: 7 },
    )
    // The rules say nothing if the Runs never get there.
    for (const count of Object.values(seen)) expect(count).toBeGreaterThan(50)
  })
})
