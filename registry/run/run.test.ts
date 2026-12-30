import * as fc from 'fast-check'
import { describe, expect, test } from 'vitest'

import { act, createRun, currentStop, isParting, runState, stopsOnTheWay, waysToReroute } from './run.ts'
import type { Action, Run, Stop } from './run.ts'

const at = '10:42'
const trip = () =>
  createRun({
    id: 'trip',
    name: 'Team trip',
    path: [
      { id: 'dates', name: 'Find dates' },
      {
        branches: [
          { id: 'harbour', name: 'Harbour Hotel', stops: [{ id: 'book-h', name: 'Harbour Hotel', needsPerson: true }] },
          { id: 'garden', name: 'Garden Hotel', stops: [{ id: 'book-g', name: 'Garden Hotel', needsPerson: true }] },
        ],
      },
      { id: 'invites', name: 'Send invites' },
    ],
  })

const agent = (what: 'start' | 'finish' | 'fail', stop: string): Action => ({ by: 'agent', do: what, stop, at })
const ask = (stop: string, question = 'Book it?'): Action => ({ by: 'agent', do: 'ask', stop, question, at })
const approve = (number: number): Action => ({ by: 'person', do: 'approve', ask: number, at })
const hold: Action = { by: 'person', do: 'hold', at }
const release = (number: number): Action => ({ by: 'person', do: 'release', hold: number, at })
const reroute = (to: string): Action => ({ by: 'person', do: 'reroute', to, at })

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
const allStops = (run: Run): Stop[] =>
  run.path.flatMap((part) => (isParting(part) ? part.branches.flatMap(({ stops }) => stops) : part))
const states = (run: Run) => Object.fromEntries(allStops(run).map(({ id, state }) => [id, state]))

const atHotel = [agent('start', 'dates'), agent('finish', 'dates'), ask('book-h')]

test('a Run from start to arrival, with its Log', () => {
  const waiting = after(...atHotel)
  expect(runState(waiting)).toBe('waiting')
  const run = after(...atHotel, approve(1), agent('start', 'book-h'), agent('finish', 'book-h'))
  expect(states(run)).toEqual({ dates: 'done', 'book-h': 'done', 'book-g': 'skipped', invites: 'planned' })
  const arrived = [agent('start', 'invites'), agent('finish', 'invites')].reduce((now, next) => act(now, next).run, run)
  expect(runState(arrived)).toBe('arrived')
  expect(arrived.log.map(({ by, what }) => `${by}: ${what}`)).toEqual([
    'agent: Started Find dates',
    'agent: Finished Find dates',
    'agent: Book it?',
    'person: Approved Harbour Hotel',
    'agent: Started Harbour Hotel',
    'agent: Finished Harbour Hotel',
    'agent: Started Send invites',
    'agent: Finished Send invites',
  ])
  expect(reason(arrived, hold)).toBe('The run has already arrived.')
})

test('an Approve answers one Ask, so a new price needs a new one', () => {
  const run = after(...atHotel, approve(1), ask('book-h', 'Book it for €210?'))
  expect(runState(run)).toBe('waiting')
  expect(reason(run, agent('start', 'book-h'))).toBe('Harbour Hotel needs an approval first.')
  expect(reason(run, approve(1))).toBe('What is asked has changed since this was shown.')
  expect(reason(act(run, approve(2)).run, approve(2))).toBe('Harbour Hotel is already approved.')
})

test('a Hold lets running work finish, and stops the next Stop', () => {
  const run = after(agent('start', 'dates'), hold, agent('finish', 'dates'), ask('book-h'), approve(1))
  expect(runState(run)).toBe('held')
  expect(reason(run, agent('start', 'book-h'))).toBe('The run is held.')
  expect(reason(run, hold)).toBe('The run is already held.')
  expect(reason(act(run, release(1)).run, agent('start', 'book-h'))).toBeUndefined()
})

test('a late Release does not end a Hold placed after it', () => {
  expect(reason(after(hold, release(1), hold), release(1))).toBe('The run was held again after this was shown.')
})

test('a Reroute drops the Approve, and can be taken back until work starts', () => {
  const run = after(...atHotel, approve(1), reroute('garden'))
  expect(states(run)).toMatchObject({ 'book-h': 'skipped', 'book-g': 'planned' })
  expect(reason(run, reroute('garden'))).toBe('The run already goes by Garden Hotel.')
  const back = act(run, reroute('harbour')).run
  expect(states(back)).toMatchObject({ 'book-h': 'planned', 'book-g': 'skipped' })
  expect(reason(back, agent('start', 'book-h'))).toBe('Harbour Hotel needs an approval first.')
})

test('a failed Stop leaves the other way open, and closes its own', () => {
  const failed = after(...atHotel, approve(1), agent('start', 'book-h'), agent('fail', 'book-h'))
  expect(runState(failed)).toBe('failed')
  expect(waysToReroute(failed).map(({ id }) => id)).toEqual(['garden'])
  const rerouted = act(failed, reroute('garden')).run
  expect(runState(rerouted)).toBe('running')
  expect(states(rerouted)).toMatchObject({ 'book-h': 'failed', 'book-g': 'planned' })
  expect(reason(rerouted, reroute('harbour'))).toBe('Harbour Hotel has already failed.')
})

test('a Reroute is refused once work on the way has started', () => {
  const run = after(...atHotel, approve(1), agent('start', 'book-h'))
  expect(waysToReroute(run)).toEqual([])
  expect(reason(run, reroute('garden'))).toBe('Work on Harbour Hotel has already started.')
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
      const stop = (needsPerson: boolean) => ({ id: `s${(count += 1)}`, name: `Stop ${count}`, needsPerson })
      return createRun({
        id: 'run',
        name: 'Run',
        path: parts.map((part, i) =>
          typeof part === 'boolean'
            ? stop(part)
            : { branches: part.map((stops, j) => ({ id: `b${i}${j}`, name: `Way ${i}${j}`, stops: stops.map(stop) })) },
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
        'reroute',
        'reroute',
        'fail',
      ),
    ),
    by: fc.constantFrom('person', 'agent'),
    pick: fc.nat(20),
    late: fc.boolean(),
  })
  const takesItOn = (run: Run): Move => {
    const stop = currentStop(run)
    const approved = !stop?.needsPerson || stop.ask?.approved
    const what =
      stop?.state === 'waiting' ? 'approve' : stop?.state === 'running' ? 'finish' : approved ? 'start' : 'ask'
    return { do: run.hold ? 'release' : what, by: 'person', pick: 0, late: false }
  }
  const toAction = (run: Run, move: Move): Action => {
    const { do: what, by, pick, late } = move.do === 'next' ? takesItOn(run) : move
    const stop = late ? allStops(run)[pick % Math.max(1, allStops(run).length)]?.id : currentStop(run)?.id
    const ways = run.path.flatMap((part) => (isParting(part) ? part.branches.map(({ id }) => id) : []))
    return {
      do: what,
      by: ['ask', 'start', 'finish', 'fail'].includes(what) && !late ? 'agent' : by,
      at,
      stop: stop ?? 'none',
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
    const seen = { approved: 0, rerouted: 0, arrived: 0, failed: 0 }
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

          // Only a person approves, releases and reroutes, and only the agent works.
          if (['approve', 'release', 'reroute'].includes(action.do)) expect(action.by).toBe('person')
          else if (action.do !== 'hold') expect(action.by).toBe('agent')
          if (action.do === 'approve') {
            approved.add(action.ask)
            seen.approved += 1
          }

          const old = new Map(allStops(before).map((stop) => [stop.id, stop]))
          for (const stop of allStops(run)) {
            const was = old.get(stop.id)!
            if (stop.state !== 'running' || was.state === 'running') continue
            // Nothing starts unapproved, while held, or twice.
            if (was.needsPerson || was.ask) expect(approved.has(was.ask?.number ?? 0)).toBe(true)
            expect(before.hold).toBeUndefined()
            starts.set(stop.id, (starts.get(stop.id) ?? 0) + 1)
            expect(starts.get(stop.id)).toBe(1)
          }

          // A Hold ends only with its own Release.
          if (before.hold && !run.hold) expect(action).toMatchObject({ do: 'release', hold: before.hold.number })

          // A Reroute changes the way, and never onto one that failed.
          if (action.do === 'reroute') {
            seen.rerouted += 1
            const branch = run.path
              .flatMap((part) => (isParting(part) ? part.branches : []))
              .find(({ id }) => id === action.to)
            expect(stopsOnTheWay(run)).toEqual(expect.arrayContaining(branch!.stops))
            for (const stop of branch!.stops) {
              expect(stop.state).toBe('planned')
              expect(old.get(stop.id)!.state).not.toBe('failed')
            }
            expect(run.path).not.toEqual(before.path)
          }

          // No work is under way or finished on a way the Run has left.
          const onTheWay = new Set(stopsOnTheWay(run).map(({ id }) => id))
          for (const stop of allStops(run)) {
            const right = onTheWay.has(stop.id)
              ? stop.state !== 'skipped'
              : ['planned', 'skipped', 'failed'].includes(stop.state)
            const asks = Boolean(stop.ask && !stop.ask.approved)
            // One expect for each Stop at each step takes seconds.
            if (!right || asks !== (stop.state === 'waiting')) expect.fail(`${stop.name} is ${stop.state}`)
          }

          // A Run that hasn't ended has a way on.
          const state = runState(run)
          if (state === 'running') expect(['planned', 'running']).toContain(currentStop(run)?.state)
          if (state === 'arrived') seen.arrived += 1
          if (state === 'failed') seen.failed += 1
        }
      }),
      { numRuns: 1000, seed: 7 },
    )
    // The rules say nothing if the Runs never get there.
    for (const count of Object.values(seen)) expect(count).toBeGreaterThan(50)
  })
})
