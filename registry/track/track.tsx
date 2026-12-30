'use client'

import { useLayoutEffect, useRef, type HTMLAttributes, type ReactNode, type RefObject } from 'react'

import { Stop } from '@/components/ui/stop'
import { cn } from '@/lib/signalbox'
import { bySize, type BySize } from '@/lib/signalbox-layout'
import {
  currentStop,
  isParting,
  runState,
  stopsOnTheWay,
  waysToReroute,
  type Parting,
  type Run,
  type Stop as RunStop,
} from '@/lib/signalbox-run'

type Direction = 'across' | 'down'

export type TrackProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** The Run to draw. The Track keeps no copy, so it always shows what the Run says. */
  run: Run
  /** Which way the line goes. By screen size: `{ base: 'down', lg: 'across' }`. */
  direction?: BySize<Direction>
  /** Classes to add. */
  className?: string
}

const shown = {
  base: { yes: 'block', no: 'hidden' },
  sm: { yes: 'sm:block', no: 'sm:hidden' },
  lg: { yes: 'lg:block', no: 'lg:hidden' },
}

/** One Run drawn as a line of Stops, across or down, with a Train where the Run is. */
export function Track({ run, direction = 'across', className, ...props }: TrackProps) {
  const sizes = typeof direction === 'string' ? { base: direction } : { base: 'across' as const, ...direction }
  const used = (['across', 'down'] as const).filter((way) => Object.values(sizes).includes(way))
  const last = run.log.at(-1)
  return (
    <div
      role="group"
      aria-label={run.name}
      data-held={runState(run) === 'held' || undefined}
      className={cn('group/track font-text text-sm text-ink', className)}
      {...props}
    >
      {used.map((way) => (
        <span
          key={way}
          className={cn(
            bySize(
              Object.fromEntries(Object.entries(sizes).map(([size, value]) => [size, value === way ? 'yes' : 'no'])),
              shown,
            ),
          )}
        >
          <Line run={run} direction={way} />
        </span>
      ))}
      <span role="status" className="sr-only">
        {last && `${last.what}${/[.?!]$/.test(last.what) ? '' : '.'} ${outcome[runState(run)]}`}
      </span>
    </div>
  )
}

/** The line behind the Train. It loses its colour while a person holds the Run. */
const LIT = 'text-action group-data-held/track:text-ink-quiet'

const outcome = {
  running: '',
  waiting: 'The run needs you.',
  held: 'The run is held.',
  arrived: 'The run has arrived.',
  failed: 'The run has stopped.',
}

/** How far a side line is from the one before it, in rem. Across, a Stop's name fits between them. */
const LANE = { across: 5.5, down: 2 }
const FIRST_LANE = { across: 2.5, down: 2 }
const laneAt = (lane: number, direction: Direction) =>
  lane === 0 ? 0 : FIRST_LANE[direction] + (lane - 1) * LANE[direction]

function Line({ run, direction }: { run: Run; direction: Direction }) {
  const line = useRef<HTMLOListElement>(null)
  const way = stopsOnTheWay(run)
  const current = currentStop(run)
  const at = current ?? way.at(-1)
  useGlide(line, run, at, direction)

  const reached = new Set(way.slice(0, current ? way.indexOf(current) + 1 : undefined).map((stop) => stop.id))
  const open = waysToReroute(run).map((branch) => branch.id)
  const lanes = Math.max(1, ...run.path.map((part) => (isParting(part) ? part.branches.length : 1)))
  const draw = (stop: RunStop, more: Partial<MarkedStopProps> = {}) => (
    <MarkedStop
      key={stop.id}
      stop={stop}
      direction={direction}
      reached={reached.has(stop.id)}
      train={stop === at}
      word={run.hold && stop === current && (stop.state === 'planned' || stop.state === 'waiting') ? 'Held' : undefined}
      textAt={laneAt(lanes - 1, direction)}
      {...more}
    />
  )
  return (
    <ol ref={line} role="list" className={direction === 'across' ? 'flex min-w-0 items-start' : 'block'}>
      {run.path.map((part, index) =>
        isParting(part) ? (
          <Ways
            key={part.branches[0]?.id ?? index}
            parting={part}
            direction={direction}
            reached={isPast(run, index)}
            open={open}
          >
            {draw}
          </Ways>
        ) : (
          draw(part)
        ),
      )}
    </ol>
  )
}

/** Whether the Run has got to a parting, and whether it has gone through it. */
function isPast(run: Run, index: number) {
  const done = (from: number, to: number) =>
    stopsOnTheWay({ ...run, path: run.path.slice(from, to) }).every((stop) => stop.state === 'done')
  return { in: done(0, index), out: done(0, index + 1) }
}

type WaysProps = {
  parting: Parting
  direction: Direction
  reached: { in: boolean; out: boolean }
  /** The ways a person can still send the Run. */
  open: string[]
  children: (stop: RunStop, more: Partial<MarkedStopProps>) => ReactNode
}

function Ways({ parting, direction, reached, open, children }: WaysProps) {
  const across = direction === 'across'
  const longest = Math.max(1, ...parting.branches.map((branch) => branch.stops.length))
  const lit = (branch: string, end: 'in' | 'out') => branch === parting.taken && reached[end]
  const ends = (end: 'in' | 'out') => (
    <span aria-hidden="true" className="relative block h-8">
      {/* The way taken is drawn last, over the others. */}
      {inOrder(parting).map(({ id, lane }) => (
        <End key={id} way={id} end={end} lane={lane} direction="down" lit={lit(id, end)} />
      ))}
    </span>
  )
  return (
    <li className={cn(across && 'min-w-0')} style={across ? { flex: longest + 0.5 } : undefined}>
      {!across && ends('in')}
      <ul role="list" aria-label={`One of ${parting.branches.length} ways`}>
        {parting.branches.map((branch, lane) => (
          <li key={branch.id} className={cn(across && 'relative flex')}>
            <span className="sr-only">{branch.id === parting.taken ? 'The way taken' : 'Another way'}</span>
            {across && <End way={branch.id} end="in" lane={lane} direction="across" lit={lit(branch.id, 'in')} />}
            <ol role="list" aria-label={branch.name} className={cn(across && 'flex min-w-0 flex-1')}>
              {(branch.stops.length ? branch.stops : [{ ...branch, state: 'planned' as const }]).map((stop) => {
                const more: Partial<MarkedStopProps> = { lane }
                if (!branch.stops.length) more.straight = { lit: lit(branch.id, 'out') }
                if (open.includes(branch.id)) more.word = 'Another way'
                if (!across) {
                  // Lines before this one are already past their Stops, those after it have theirs to come.
                  more.beside = parting.branches
                    .map(({ id }, other) => ({ lane: other, lit: lit(id, other < lane ? 'out' : 'in') }))
                    .filter((other) => other.lane !== lane)
                }
                // A way the Run left but can come back to is as open as one it never took.
                return children(open.includes(branch.id) ? { ...stop, state: 'planned' } : stop, more)
              })}
            </ol>
            {across && <End way={branch.id} end="out" lane={lane} direction="across" lit={lit(branch.id, 'out')} />}
          </li>
        ))}
      </ul>
      {!across && ends('out')}
    </li>
  )
}

const inOrder = ({ branches, taken }: Parting) =>
  branches.map(({ id }, lane) => ({ id, lane })).sort((a, b) => Number(a.id === taken) - Number(b.id === taken))

type EndProps = { way: string; end: 'in' | 'out'; lane: number; direction: Direction; lit: boolean }

/** The piece of track that joins a side line to the main one. For the main line it goes straight on. */
function End({ way, end, lane, direction, lit }: EndProps) {
  const across = direction === 'across'
  const away = `${laneAt(lane, direction)}rem`
  // Out into the side line, and back from it.
  const [from, to] = end === 'in' ? ['0 0', '100 100'] : across ? ['0 100', '100 0'] : ['100 0', '0 100']
  return (
    <span
      aria-hidden="true"
      className={across ? cn('relative h-10 w-8 shrink-0', !lane && 'self-end') : 'absolute inset-y-0 left-0 w-10'}
    >
      {lane === 0 ? (
        <Rail direction={direction} lit={lit} />
      ) : (
        <svg
          data-way={way}
          data-end={end}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={
            across
              ? { left: 0, width: '100%', top: `calc(1.25rem - ${away})`, height: away }
              : { left: '1.25rem', width: away, top: 0, height: '100%' }
          }
          className={cn(
            'absolute overflow-visible transition-colors duration-300 motion-reduce:transition-none',
            lit ? LIT : 'text-rail',
          )}
        >
          <path
            d={`M${from} L${to}`}
            vectorEffect="non-scaling-stroke"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray="26 4"
          />
        </svg>
      )}
    </span>
  )
}

/** A straight piece of track that fills the box around it, or the half before or after its Stop. */
function Rail({
  direction,
  part = 'all',
  lit,
}: {
  direction: Direction
  part?: 'all' | 'before' | 'after'
  lit: boolean
}) {
  const across = direction === 'across'
  return (
    <svg
      aria-hidden="true"
      className={cn(
        'absolute transition-colors duration-300 motion-reduce:transition-none',
        lit ? LIT : 'text-rail',
        across ? 'top-4 h-2' : 'left-4 w-2',
        across && { all: 'left-0 w-full', before: 'left-0 w-1/2', after: 'left-1/2 w-1/2' }[part],
        !across && { all: 'top-0 h-full', before: 'top-0 h-5', after: 'top-5 bottom-0 h-full' }[part],
      )}
    >
      <line
        x1={across ? 0 : 4}
        y1={across ? 4 : 0}
        x2={across ? '100%' : 4}
        y2={across ? 4 : '100%'}
        stroke="currentColor"
        strokeWidth="8"
        strokeDasharray="26 4"
      />
    </svg>
  )
}

type MarkedStopProps = {
  stop: RunStop
  direction: Direction
  reached: boolean
  train: boolean
  word?: string
  /** Where the names start when the line goes down, past every side line. */
  textAt: number
  lane?: number
  /** Going down, the other lines that pass by this Stop. */
  beside?: { lane: number; lit: boolean }[]
  /** A way with no Stops of its own: only its name and its line. */
  straight?: { lit: boolean }
}

function MarkedStop(props: MarkedStopProps) {
  const { stop, direction, reached, train, word, textAt, lane = 0, beside = [], straight } = props
  const across = direction === 'across'
  const done = stop.state === 'done'
  const mark = straight ? (
    <span aria-hidden="true" className={cn('relative block', across ? 'h-10' : 'h-full w-10')}>
      <Rail direction={direction} lit={straight.lit} />
    </span>
  ) : (
    <span aria-hidden="true" className={cn('relative block', across ? 'h-10' : 'h-full w-10')}>
      <Rail direction={direction} part="before" lit={reached} />
      <Rail direction={direction} part="after" lit={done} />
      <span
        data-stop={stop.id}
        className={cn(
          'absolute flex size-10 items-center justify-center',
          across ? 'top-0 left-1/2 -translate-x-1/2' : 'top-0 left-0',
        )}
      >
        <Mark state={stop.state} direction={direction} />
        {train && <Train direction={direction} back={stop.state === 'failed'} />}
      </span>
    </span>
  )
  const label = straight ? (
    <span className="block">
      <span className="block font-semibold">{stop.name}</span>
      {word && <span className="text-ink-quiet">{word}</span>}
    </span>
  ) : (
    <Stop stop={stop} word={word} />
  )
  if (across) {
    // Names of side lines stand under them, so that the lines stay close.
    return (
      <li className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            'flex h-16 justify-center px-2 text-center',
            lane ? 'order-last items-start pt-1' : 'items-end pb-1',
          )}
        >
          <span className="flex max-w-full flex-col items-center">{label}</span>
        </span>
        {mark}
      </li>
    )
  }
  return (
    <li className="relative min-h-16 pb-4">
      {beside.map((other) => (
        <span
          key={other.lane}
          aria-hidden="true"
          className="absolute inset-y-0 w-10"
          style={{ left: `${laneAt(other.lane, direction)}rem` }}
        >
          <Rail direction="down" lit={other.lit} />
        </span>
      ))}
      <span className="absolute inset-y-0" style={{ left: `${laneAt(lane, direction)}rem` }}>
        {mark}
      </span>
      <span className="block pt-2" style={{ marginLeft: `${textAt + 3.5}rem` }}>
        {label}
      </span>
    </li>
  )
}

/** The Stop itself, on the line: filled once it is done, crossed out if it failed. */
function Mark({ state, direction }: { state: RunStop['state']; direction: Direction }) {
  if (state === 'failed') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" className="relative">
        <path d="M2 2H30V30H2Z" className="fill-page stroke-stop stroke-3" />
        <path d="M10 10L22 22M22 10L10 22" className="stroke-stop stroke-3" />
      </svg>
    )
  }
  return (
    <span
      className={cn(
        'relative border-2',
        direction === 'across' ? 'h-6 w-3' : 'h-3 w-6',
        state === 'done' ? 'border-ink bg-ink' : 'border-ink-quiet bg-page',
        state === 'skipped' && 'border-dashed',
      )}
    />
  )
}

function Train({ direction, back }: { direction: Direction; back: boolean }) {
  const across = direction === 'across'
  return (
    <span data-train className="absolute z-1">
      <span
        className={cn(
          'flex items-center justify-center border-3 border-page bg-action text-on-action transition-transform duration-300 ease-settle motion-reduce:transition-none',
          'group-data-held/track:bg-ink-quiet group-data-held/track:text-page',
          across ? 'h-6 w-12' : 'h-12 w-6',
          // It never got to a Stop that failed.
          back && (across ? '-translate-x-12' : '-translate-y-11'),
        )}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          className={cn(across ? 'translate-x-3' : 'translate-y-3 rotate-90')}
        >
          <path d="M4 1.5L9 6L4 10.5" className="fill-none stroke-current stroke-2" />
        </svg>
      </span>
    </span>
  )
}

type Point = { x: number; y: number }

/** Moves the Train along the line to where the Run is now, from wherever it was at that moment. */
function useGlide(line: RefObject<HTMLOListElement | null>, run: Run, at: RunStop | undefined, direction: Direction) {
  const before = useRef<{
    stop?: string
    way?: string
    moving?: { animation: Animation; points: Point[]; steps: number[] }
  }>({})
  const stop = at?.id
  const way = run.path
    .flatMap((part) => (isParting(part) ? part.branches : []))
    .find((branch) => at && branch.stops.includes(at))?.id

  useLayoutEffect(() => {
    const { stop: lastStop, way: lastWay, moving } = before.current
    if (lastStop === stop) return
    before.current = { stop, way }
    const list = line.current
    const train = list?.querySelector('[data-train]')
    if (!list || !train || !lastStop || !stop) return
    // Hidden at this screen size, or a person who asked for less motion.
    if (!list.getClientRects().length || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const origin = list.getBoundingClientRect()
    const find = (selector: string) => list.querySelector(selector)?.getBoundingClientRect()
    const middle = (id: string): Point | undefined => {
      const box = find(`[data-stop="${CSS.escape(id)}"]`)
      return box && { x: box.x + box.width / 2 - origin.x, y: box.y + box.height / 2 - origin.y }
    }
    /** The two ends of the piece that joins a way to the main line, in the order the Train meets them. */
    const joint = (id: string, end: 'in' | 'out'): Point[] => {
      const box = find(`[data-way="${CSS.escape(id)}"][data-end="${end}"]`)
      if (!box || !box.width || !box.height) return []
      const [left, right, top, bottom] = [
        box.left - origin.x,
        box.right - origin.x,
        box.top - origin.y,
        box.bottom - origin.y,
      ]
      if (end === 'in')
        return [
          { x: left, y: top },
          { x: right, y: bottom },
        ]
      return direction === 'across'
        ? [
            { x: left, y: bottom },
            { x: right, y: top },
          ]
        : [
            { x: right, y: top },
            { x: left, y: bottom },
          ]
    }

    const goal = middle(stop)
    const from = moving && moving.animation.playState === 'running' ? along(moving) : middle(lastStop)
    if (!goal || !from) return
    const points = [from]
    if (lastWay !== way) {
      const sameParting = run.path.some(
        (part) => isParting(part) && [lastWay, way].every((id) => part.branches.some((branch) => branch.id === id)),
      )
      if (lastWay) points.push(...(sameParting ? joint(lastWay, 'in').reverse() : joint(lastWay, 'out')))
      if (way) points.push(...joint(way, 'in'))
    }
    points.push(goal)

    const lengths = points.map((point, i) =>
      i ? Math.hypot(point.x - points[i - 1]!.x, point.y - points[i - 1]!.y) : 0,
    )
    const total = lengths.reduce((sum, length) => sum + length, 0)
    if (!total) return
    let sum = 0
    const steps = lengths.map((length) => (sum += length) / total)
    const animation = train.animate(
      points.map((point, i) => ({
        translate: `${point.x - goal.x}px ${point.y - goal.y}px`,
        offset: Math.min(1, steps[i]!),
      })),
      {
        duration: Math.min(900, 400 + total),
        easing: getComputedStyle(list).getPropertyValue('--ease-settle') || 'ease-out',
      },
    )
    before.current.moving = { animation, points, steps }
  }, [line, run, stop, way, direction])
}

/** Where a moving Train is now. */
function along({ animation, points, steps }: { animation: Animation; points: Point[]; steps: number[] }): Point {
  const progress = animation.effect?.getComputedTiming().progress ?? 1
  const next = Math.max(
    1,
    steps.findIndex((step) => step >= progress),
  )
  const [a, b] = [points[next - 1]!, points[next]!]
  const part = (progress - steps[next - 1]!) / (steps[next]! - steps[next - 1]! || 1)
  return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }
}
