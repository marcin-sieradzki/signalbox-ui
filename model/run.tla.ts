// A model of one Run while a person, the agent and two views (Track and chat) act on it at once.
// It settles what a Run may do before the Run model is written (ADR 0010).
//
// The Run: `first`, then a parting with two ways (`mainA`, `mainB` or `altA`, `altB`), then `last`.
// `mainA` and `altA` need a person. Every button press is sent, and arrives later in any order, so
// a press can meet a Run that has moved on since the person looked.
//
// Limits: at most 2 presses under way, 3 asks, 2 Holds and 2 Reroutes in one Run.
// Left out: more than two ways, partings inside partings, several Runs, lost presses, and what the
// agent does outside the Run. `start` is one step: the agent asks to start a Stop and begins the
// work only once the Run has let it. An agent that begins first and reports afterwards isn't covered.
import { TLA } from 'tla'

type Way = 'main' | 'alt'
type Who = 'person' | 'agent'
type Kind = 'approve' | 'hold' | 'release' | 'reroute'
type Stop = 'first' | 'mainA' | 'mainB' | 'altA' | 'altB' | 'last'
type State = 'planned' | 'running' | 'done' | 'failed'
/** `n` is the ask an Approve answers, or the Hold a Release ends. `to` is where a Reroute goes. */
type Press = { kind: Kind; by: Who; n: number; to: Way }

const ASKS = 3
const HOLDS = 2
const REROUTES = 2

let stops: Record<Stop, State> = {
  first: 'planned',
  mainA: 'planned',
  mainB: 'planned',
  altA: 'planned',
  altB: 'planned',
  last: 'planned',
}
let way: Way = 'main'
/** The ask open now, or 0. Every ask in a Run has its own number. */
let ask = 0
let asks = 0
/** Whether the open ask has its Approve. */
let approved = false
/** The Hold in force, or 0. Every Hold has its own number. */
let hold = 0
let holds = 0
let reroutes = 0
let sent: Press[] = []

// What really happened, kept only so the rules can be stated without repeating the guards.
/** The asks a person pressed Approve on. */
let personApproved: number[] = []
/** The ask each Stop that needs a person started under, or 0. */
let startedUnder: { mainA: number; altA: number } = { mainA: 0, altA: 0 }
/** The Holds a person pressed Release on. */
let personReleased: number[] = []
let endedHolds: number[] = []
/** Who caused each Reroute. */
let reroutedBy: Who[] = []
/** How often a Stop has started. */
let starts: Record<Stop, number> = { first: 0, mainA: 0, mainB: 0, altA: 0, altB: 0, last: 0 }

const path = (w: Way): Stop[] =>
  w === 'main' ? ['first', 'mainA', 'mainB', 'last'] : ['first', 'altA', 'altB', 'last']
const partOf = (w: Way): Stop[] => (w === 'main' ? ['mainA', 'mainB'] : ['altA', 'altB'])
const other = (w: Way): Way => (w === 'main' ? 'alt' : 'main')
const needsPerson = (s: Stop) => s === 'mainA' || s === 'altA'
const next = () => path(way).find((s) => stops[s] !== 'done')
const busy = () => path('main').concat(path('alt')).some((s) => stops[s] === 'running')
const failed = () => path(way).some((s) => stops[s] === 'failed')
const arrived = () => path(way).every((s) => stops[s] === 'done')

const canReroute = (to: Way) => {
  if (arrived()) return false
  if (to === way) return false // guard: names-its-way
  if (partOf(way).some((s) => stops[s] === 'running')) return false // guard: not-while-running
  if (partOf(way).some((s) => stops[s] === 'done')) return false // guard: not-after-done
  if (partOf(to).some((s) => stops[s] === 'failed')) return false // guard: not-onto-failed
  if (stops.last !== 'planned' || stops.first === 'failed') return false
  return true
}

// The agent

/** The agent reaches a Stop that needs a person, and asks. */
export const openAsk = () => {
  const s = next()
  if (s === undefined || !needsPerson(s) || stops[s] !== 'planned' || ask !== 0 || asks >= ASKS) return
  asks += 1
  ask = asks
}

/** What the agent asks for changes, such as the price, so it is a new ask. */
export const changeAsk = () => {
  if (ask === 0 || asks >= ASKS) return
  asks += 1
  ask = asks
  approved = false // guard: new-ask-needs-new-approve
}

export const start = () => {
  const s = next()
  if (s === undefined || stops[s] !== 'planned' || busy()) return
  if (hold !== 0) return // guard: hold-stops-start
  if (needsPerson(s) && !approved) return // guard: approve-before-start
  if (s === 'mainA' || s === 'altA') startedUnder[s] = ask
  stops[s] = 'running'
  starts[s] += 1
  ask = 0
  approved = false
}

export const finish = (ok: boolean) => {
  const s = next()
  if (s === undefined || stops[s] !== 'running') return
  stops[s] = ok ? 'done' : 'failed'
}

// The person, or the agent working the page, presses a button that is showing

export const press = (kind: Kind, by: Who) => {
  if (sent.length >= 2 || arrived()) return
  if (kind === 'approve' && (ask === 0 || approved)) return
  if (kind === 'hold' && (hold !== 0 || holds >= HOLDS)) return
  if (kind === 'release' && hold === 0) return
  if (kind === 'reroute' && (!canReroute(other(way)) || reroutes >= REROUTES)) return
  const n = kind === 'approve' ? ask : kind === 'release' ? hold : 0
  sent = [...sent, { kind, by, n, to: other(way) }]
  if (by === 'person' && kind === 'approve') personApproved = [...personApproved.filter((x) => x !== n), n]
  if (by === 'person' && kind === 'release') personReleased = [...personReleased.filter((x) => x !== n), n]
}

/** A press arrives. The Run takes it, or refuses it and stays as it was. */
export const arrive = (i: 0 | 1) => {
  const p = sent[i]
  if (p === undefined) return
  sent = sent.filter((_, j) => j !== i)
  if (p.by === 'agent' && p.kind !== 'hold') return // guard: agent-may-only-hold
  if (p.kind === 'approve') {
    if (ask === 0) return
    if (p.n !== ask) return // guard: approve-names-its-ask
    approved = true
  } else if (p.kind === 'hold') {
    if (hold !== 0 || holds >= HOLDS || arrived()) return
    holds += 1
    hold = holds
  } else if (p.kind === 'release') {
    if (hold === 0) return
    if (p.n !== hold) return // guard: release-names-its-hold
    endedHolds = [...endedHolds, hold]
    hold = 0
  } else {
    if (!canReroute(p.to) || reroutes >= REROUTES) return
    way = p.to
    reroutes += 1
    reroutedBy = [...reroutedBy, p.by]
    ask = 0
    approved = false // guard: reroute-drops-approve
  }
}

// The rules

/** A Stop that needs a person starts only under an ask that a person approved. */
export const nothingStartsUnapproved = (): boolean =>
  (stops.mainA === 'planned' || personApproved.includes(startedUnder.mainA)) &&
  (stops.altA === 'planned' || personApproved.includes(startedUnder.altA))

/** While a Hold is in force, no Stop starts. */
export const holdStopsTheNextStop = TLA.always(
  (before: { hold: number; starts: Record<Stop, number> }) =>
    before.hold === 0 || path('main').concat(path('alt')).every((s) => starts[s] === before.starts[s]),
)

/** A Hold ends only when a person released that Hold. */
export const onlyItsOwnReleaseEndsAHold = (): boolean => endedHolds.every((n) => personReleased.includes(n))

/** No Stop starts twice, whatever way the Run takes. */
export const nothingRunsTwice = (): boolean => path('main').concat(path('alt')).every((s) => starts[s] <= 1)

/** Work is never under way, or finished, on a way the Run has left. */
export const oneWayOnly = (): boolean =>
  partOf(other(way)).every((s) => stops[s] === 'planned' || stops[s] === 'failed')

/** A Run never goes back to a way where a Stop failed. */
export const neverOntoAFailedWay = TLA.always(
  (before: { way: Way; stops: Record<Stop, State> }) =>
    before.way === way || partOf(way).every((s) => before.stops[s] !== 'failed'),
)

/** The same Reroute pressed twice changes the Run once. */
export const aRerouteChangesTheWay = TLA.always(
  (before: { way: Way; reroutes: number }) => before.reroutes === reroutes || before.way !== way,
)

export const onlyAPersonReroutes = (): boolean => reroutedBy.every((by) => by === 'person')

/** A Run that hasn't ended can go on: work is under way, it is held, or its next Stop is ready or asks. */
export const thereIsAWayOn = (): boolean => {
  if (arrived() || failed() || busy() || hold !== 0) return true
  const s = next()
  return s !== undefined && stops[s] === 'planned'
}
