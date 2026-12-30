/** One step of a Run. */
export type Stop = {
  /** Its own in the whole Run. */
  id: string
  name: string
  /** One line under the name: a price, or why it failed. */
  note?: string
  state: 'planned' | 'running' | 'waiting' | 'done' | 'skipped' | 'failed'
  /** It never starts without an Approve. */
  needsPerson?: boolean
  ask?: Ask
}

/** What a waiting Stop wants a person to approve. Another price is another Ask, with its own number. */
export type Ask = { number: number; question: string; note?: string; approved: boolean }

/** One way through part of a Run. */
export type Branch = { id: string; name: string; stops: Stop[] }

/** Where a Run can go one of several ways. `taken` is the id of the Branch it follows. */
export type Parting = { branches: Branch[]; taken: string }

export type LogEntry = { at: string; by: 'person' | 'agent'; what: string }

/** One piece of work an agent does. A plain value: keep it in React state, on a server or in a stream. */
export type Run = {
  id: string
  name: string
  path: (Stop | Parting)[]
  /** The Hold in force. */
  hold?: { number: number; by: 'person' | 'agent' }
  /** Oldest first. */
  log: LogEntry[]
  /** The last number given to an Ask and to a Hold, so none is used twice. */
  asks: number
  holds: number
}

/** `at` is the time for the Log. `say` replaces the words we would put there. */
type Said = { at: string; say?: string }

export type PersonAction = Said & { by: 'person' } & (
    { do: 'approve'; ask: number } | { do: 'hold' } | { do: 'release'; hold: number } | { do: 'reroute'; to: string }
  )
export type AgentAction = Said & { by: 'agent' } & (
    | { do: 'ask'; stop: string; question: string; note?: string }
    | { do: 'start' | 'finish' | 'fail'; stop: string; note?: string }
    | { do: 'hold' }
  )
export type Action = PersonAction | AgentAction

/** The next Run and its new Log entry, or the Run as it was and why the action was refused. */
export type Outcome = { ok: true; run: Run; entry: LogEntry } | { ok: false; run: Run; reason: string }

export type RunState = 'running' | 'waiting' | 'held' | 'arrived' | 'failed'

type NewStop = Pick<Stop, 'id' | 'name' | 'note' | 'needsPerson'>
type NewRun = Pick<Run, 'id' | 'name'> & {
  path: (NewStop | { branches: (Omit<Branch, 'stops'> & { stops: NewStop[] })[] })[]
}

/** A Run where nothing has happened yet. Of several Branches it takes the first. */
export function createRun({ id, name, path }: NewRun): Run {
  const plan = (stop: NewStop): Stop => ({ ...stop, state: 'planned' })
  const run: Run = {
    id,
    name,
    path: path.map((part) => {
      if (!('branches' in part)) return plan(part)
      const [first] = part.branches
      if (!first) throw new Error(`A parting in the Run "${name}" has no Branch`)
      return {
        taken: first.id,
        branches: part.branches.map((branch) => ({ ...branch, stops: branch.stops.map(plan) })),
      }
    }),
    log: [],
    asks: 0,
    holds: 0,
  }
  const branches = run.path.flatMap((part) => (isParting(part) ? part.branches : []))
  const stops = stopsOf(run)
  for (const ids of [branches.map((branch) => branch.id), stops.map((stop) => stop.id)]) {
    const twice = ids.find((one, index) => ids.indexOf(one) !== index)
    if (twice !== undefined) throw new Error(`The Run "${name}" uses the id "${twice}" twice`)
  }
  return run
}

export const isParting = (part: Stop | Parting): part is Parting => 'branches' in part

const taken = (parting: Parting) => parting.branches.find((branch) => branch.id === parting.taken)?.stops ?? []

/** The Stops on the way the Run follows now, in order. */
export const stopsOnTheWay = (run: Run): Stop[] => stopsIn(run.path)
const stopsIn = (path: Run['path']) => path.flatMap((part) => (isParting(part) ? taken(part) : part))

/** Every Stop, also those on ways the Run doesn't take. */
export const stopsOf = (run: Run): Stop[] =>
  run.path.flatMap((part) => (isParting(part) ? part.branches.flatMap((branch) => branch.stops) : part))

/** The first Stop that isn't done, if the Run hasn't arrived. */
export const currentStop = (run: Run): Stop | undefined => stopsOnTheWay(run).find((stop) => stop.state !== 'done')

export function runState(run: Run): RunState {
  const stop = currentStop(run)
  if (!stop) return 'arrived'
  if (stop.state === 'failed') return 'failed'
  if (run.hold) return 'held'
  return stop.state === 'waiting' ? 'waiting' : 'running'
}

/** The parting the Run is at: the one its current Stop is on, or one it has just passed on a way with no Stops. */
export function currentParting(run: Run): Parting | undefined {
  const current = currentStop(run)
  if (!current) return
  const at = run.path.findIndex((part) => (isParting(part) ? taken(part).includes(current) : part === current))
  const [part, before] = [run.path[at], run.path[at - 1]]
  if (part && isParting(part)) return part
  return before && isParting(before) && !taken(before).length ? before : undefined
}

/** The Branches a person can send the Run down now. */
export const waysToReroute = (run: Run): Branch[] =>
  run.path.flatMap((part) =>
    isParting(part) ? part.branches.filter((branch) => whyNotReroute(run, branch.id) === undefined) : [],
  )

/** Why a person can't send the Run down this Branch now, if they can't. */
export function whyNotReroute(run: Run, to: string): string | undefined {
  const at = run.path.findIndex((part) => isParting(part) && part.branches.some((branch) => branch.id === to))
  const parting = run.path[at]
  if (!parting || !isParting(parting)) return 'This run has no such way.'
  const branch = parting.branches.find((one) => one.id === to)!
  if (runState(run) === 'arrived') return 'The run has already arrived.'
  if (parting.taken === to) return `The run already goes by ${branch.name}.`
  if (stopsIn(run.path.slice(0, at)).some((stop) => stop.state === 'failed')) {
    return `The run failed before it could reach ${branch.name}.`
  }
  // A failed first Stop left nothing behind. One that runs or is done did.
  const begun = taken(parting).find((stop) => stop.state === 'running' || stop.state === 'done')
  const later = stopsIn(run.path.slice(at + 1)).find((stop) => ['running', 'done', 'failed'].includes(stop.state))
  if (begun ?? later) return `Work on ${(begun ?? later)!.name} has already started.`
  if (branch.stops.some((stop) => stop.state === 'failed')) return `${branch.name} has already failed.`
}

/**
 * What an action does to a Run. It never changes the Run it is given. The rules are checked in
 * `model/run.tla.ts` of Signalbox UI, so change that first.
 */
export function act(run: Run, action: Action): Outcome {
  const refuse = (reason: string): Outcome => ({ ok: false, run, reason })
  const take = (next: Partial<Run>, what: string): Outcome => {
    const entry = { at: action.at, by: action.by, what: action.say ?? what }
    return { ok: true, entry, run: { ...run, ...next, log: [...run.log, entry] } }
  }
  const current = currentStop(run)

  if (action.do === 'hold') {
    if (!current) return refuse('The run has already arrived.')
    if (run.hold) return refuse('The run is already held.')
    const number = run.holds + 1
    return take({ hold: { number, by: action.by }, holds: number }, 'Held the run')
  }

  // Types can't stop a message from a server or an agent, so who may do what is checked here too.
  if (action.do === 'approve' || action.do === 'release' || action.do === 'reroute') {
    if (action.by !== 'person') return refuse('Only a person can do this.')
    if (action.do === 'release') {
      if (!run.hold) return refuse('The run is not held.')
      if (run.hold.number !== action.hold) return refuse('The run was held again after this was shown.')
      return take({ hold: undefined }, 'Released the run')
    }
    if (action.do === 'reroute') {
      const reason = whyNotReroute(run, action.to)
      return reason
        ? refuse(reason)
        : take({ path: reroute(run, action.to) }, `Changed to ${branchName(run, action.to)}`)
    }
    const ask = current?.ask
    if (!current || !ask) return refuse('Nothing is waiting for an approval.')
    if (ask.number !== action.ask) return refuse('What is asked has changed since this was shown.')
    if (ask.approved) return refuse(`${current.name} is already approved.`)
    return take(
      { path: change(run, current.id, (stop) => ({ ...stop, state: 'planned', ask: { ...ask, approved: true } })) },
      `Approved ${current.name}`,
    )
  }

  if (action.by !== 'agent') return refuse('Only the agent can do this.')
  if (!current || current.id !== action.stop) return refuse(`${current?.name ?? 'Nothing'} is next in this run.`)
  const { name, state, ask, note } = current
  const set = (next: Partial<Stop>) => change(run, current.id, (stop) => ({ ...stop, ...next }))

  if (action.do === 'ask') {
    if (state !== 'planned' && state !== 'waiting') return refuse(`Work on ${name} has already started.`)
    const number = run.asks + 1
    // A new Ask needs a new Approve.
    const asked: Ask = { number, question: action.question, note: action.note, approved: false }
    return take({ asks: number, path: set({ state: 'waiting', ask: asked }) }, action.question)
  }
  if (action.do === 'start') {
    if (state === 'running' || state === 'failed') return refuse(`Work on ${name} has already started.`)
    if (run.hold) return refuse('The run is held.')
    if ((current.needsPerson || ask) && !ask?.approved) return refuse(`${name} needs an approval first.`)
    const path = set({ state: 'running', note: action.note ?? note, ask: undefined })
    return take({ path: skipOthers(path, current.id) }, `Started ${name}`)
  }
  if (state !== 'running') return refuse(`Work on ${name} has not started.`)
  return action.do === 'finish'
    ? take({ path: set({ state: 'done', note: action.note ?? note }) }, `Finished ${name}`)
    : take({ path: set({ state: 'failed', note: action.note ?? note }) }, `${name} failed`)
}

const mapStops = (path: Run['path'], to: (stop: Stop) => Stop): Run['path'] =>
  path.map((part) =>
    isParting(part)
      ? { ...part, branches: part.branches.map((branch) => ({ ...branch, stops: branch.stops.map(to) })) }
      : to(part),
  )

const change = (run: Run, id: string, to: (stop: Stop) => Stop) =>
  mapStops(run.path, (stop) => (stop.id === id ? to(stop) : stop))

const branchName = (run: Run, id: string) =>
  run.path.flatMap((part) => (isParting(part) ? part.branches : [])).find((branch) => branch.id === id)?.name

/** A Stop on a way the Run doesn't take. One that failed stays failed: that way is closed. */
const skip = (stop: Stop): Stop => (stop.state === 'failed' ? stop : { ...stop, state: 'skipped', ask: undefined })

const reroute = (run: Run, to: string): Run['path'] =>
  run.path.map((part) => {
    if (!isParting(part) || !part.branches.some((branch) => branch.id === to)) return part
    const branches = part.branches.map((branch) => {
      if (branch.id === to)
        return { ...branch, stops: branch.stops.map((stop) => ({ ...stop, state: 'planned' as const })) }
      return branch.id === part.taken ? { ...branch, stops: branch.stops.map(skip) } : branch
    })
    return { taken: to, branches }
  })

/** Once work on a Branch starts, the others are left behind. */
const skipOthers = (path: Run['path'], started: string): Run['path'] =>
  path.map((part) =>
    isParting(part) && taken(part).some((stop) => stop.id === started)
      ? {
          ...part,
          branches: part.branches.map((branch) =>
            branch.id === part.taken ? branch : { ...branch, stops: branch.stops.map(skip) },
          ),
        }
      : part,
  )
