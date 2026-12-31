import type { HTMLAttributes, ReactNode } from 'react'

import { readStep, Step } from '@/components/ui/step'
import { cn } from '@/lib/signalbox'
import {
  currentStep,
  isParting,
  runState,
  stepsOnTheWay,
  waysToSwitch,
  type Parting,
  type Run,
  type Step as RunStep,
} from '@/lib/signalbox-run'

export type RingProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** The Run to draw. The Ring keeps no copy, so it always shows what the Run says. */
  run: Run
  /** What stands in the middle of the ring, and makes the ring large: usually `<Approval align="center" />`. */
  children?: ReactNode
  /** Classes to add. */
  className?: string
}

const outcome = {
  running: '',
  waiting: 'The run needs you.',
  held: 'The run is held.',
  finished: 'The run has finished.',
  failed: 'The run has stopped.',
}

/** Up to this many, the Steps stand around a large ring, each beside its own piece. */
const AROUND = 6

/** One Run drawn as a ring with a piece for each Step, and the same Steps as a list. */
export function Ring({ run, children, className, ...props }: RingProps) {
  const last = run.log.at(-1)
  const way = stepsOnTheWay(run)
  const large = children !== undefined
  const words = large ? 'text-base @5xl:text-lg' : undefined
  const around = large && run.path.length <= AROUND
  return (
    <div
      role="group"
      aria-label={run.name}
      className={cn('@container min-w-0 font-text text-sm text-ink', className)}
      {...props}
    >
      <span
        className={cn(
          'grid items-center gap-6',
          !large && 'justify-items-center @md:grid-cols-3',
          large && '@5xl:grid-cols-4',
        )}
      >
        <span
          className={cn(
            'relative grid aspect-square place-items-center',
            large ? 'mx-auto w-full max-w-2xl' : 'w-44',
            large && (around ? '@5xl:col-span-2 @5xl:col-start-2 @5xl:row-start-1' : '@5xl:col-span-3'),
          )}
        >
          <MiniRing run={run} large className="absolute inset-0" />
          <span className={cn('relative text-center', large ? 'w-2/3 @xl:w-3/5' : 'w-1/2')}>
            {children ?? (
              <span aria-hidden="true">
                <span className="block font-display text-2xl font-medium tracking-display">
                  {way.filter((step) => step.state === 'done').length} of {way.length}
                </span>
                <span className="block text-ink-quiet">done</span>
              </span>
            )}
          </span>
        </span>
        <ol
          role="list"
          className={cn(
            'grid w-full gap-4',
            large ? 'grid-cols-2' : '@md:col-span-2',
            large && (around ? '@5xl:contents' : '@5xl:grid-cols-1'),
          )}
        >
          {run.path.map((part, index) => {
            const { right, top } = beside(run, index)
            return (
              <li
                key={isParting(part) ? (part.branches[0]?.id ?? index) : part.id}
                style={around ? { top: `${top}%` } : undefined}
                className={cn(
                  'min-w-0',
                  around && '@5xl:relative @5xl:row-start-1 @5xl:-translate-y-1/2 @5xl:self-start',
                  around && (right ? '@5xl:col-start-4' : '@5xl:col-start-1 @5xl:text-right'),
                )}
              >
                {isParting(part) ? (
                  <Ways run={run} parting={part} words={words} />
                ) : (
                  <Step data-step={part.id} {...readStep(run, part)} className={words} />
                )}
              </li>
            )
          })}
        </ol>
      </span>
      <span role="status" className="sr-only">
        {last && `${last.what}${/[.?!]$/.test(last.what) ? '' : '.'} ${outcome[runState(run)]}`}
      </span>
    </div>
  )
}

/** The Branches of a parting, each with its Steps. */
function Ways({ run, parting, words }: { run: Run; parting: Parting; words?: string }) {
  const open = waysToSwitch(run).map((branch) => branch.id)
  return (
    <ul role="list" aria-label={`One of ${parting.branches.length} ways`} className="grid gap-3">
      {parting.branches.map((branch) => (
        <li key={branch.id}>
          <span className="sr-only">{branch.id === parting.taken ? 'The way taken' : 'Another way'}</span>
          <ol role="list" aria-label={branch.name} className="grid gap-3">
            {branch.steps.map((step) => (
              <li key={step.id}>
                <Step data-step={step.id} {...readStep(run, step)} className={words} />
              </li>
            ))}
            {!branch.steps.length && (
              <li className={words}>
                <span className="block font-medium">{branch.name}</span>
                {open.includes(branch.id) && <span className="block text-ink-quiet">Another way</span>}
              </li>
            )}
          </ol>
        </li>
      ))}
    </ul>
  )
}

/** How many pieces of the ring come before this part of the path, and how many it has. */
function piecesOf(run: Run, index: number) {
  const count = (path: Run['path']) => stepsOnTheWay({ ...run, path }).length
  return { before: count(run.path.slice(0, index)), own: count(run.path.slice(index, index + 1)) }
}

/** Where the words for a part of the path stand: on which side of the ring, and how far down, in percent. */
function beside(run: Run, index: number) {
  const { before, own } = piecesOf(run, index)
  const middle = (before + own / 2) / Math.max(1, stepsOnTheWay(run).length)
  const top = 50 - 50 * Math.cos(middle * 2 * Math.PI)
  return { right: middle <= 0.5, top: Math.min(86, Math.max(14, top)) }
}

type Look = RunStep['state'] | 'held'

const looks: Record<Look, string> = {
  planned: 'stroke-rest',
  skipped: 'stroke-rest',
  running: 'stroke-live animate-breathe motion-reduce:animate-none',
  waiting: 'stroke-alert',
  held: 'stroke-alert',
  failed: 'stroke-alert',
  done: 'stroke-strong',
}

export type MiniRingProps = {
  /** The Run to draw. */
  run: Run
  /** A thinner line with light around it, for 10 rem and more. */
  large?: boolean
  /** Classes to add. They give it its size. */
  className?: string
}

/** Only the ring, for a small place. Say what it shows in words beside it: a screen reader skips it. */
export function MiniRing({ run, large = false, className }: MiniRingProps) {
  const steps = stepsOnTheWay(run)
  const current = currentStep(run)
  const [radius, line] = large ? [43, 5.6] : [42, 12]
  const share = 360 / Math.max(1, steps.length)
  // A round end reaches past its piece by half the line, and then there is a little air.
  const round = ((line / 2 / radius) * 180) / Math.PI + (large ? 2 : 4)
  const crowded = share < round * 2 + 4
  const gap = crowded ? share * 0.12 : round
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-ring={runState(run)}
      className={cn('size-full overflow-visible', className)}
    >
      {steps.map((step, index) => {
        const isHeld = run.hold && step === current && (step.state === 'planned' || step.state === 'waiting')
        const look: Look = isHeld ? 'held' : step.state
        const lit = look !== 'planned' && look !== 'skipped'
        const [from, to] = [index * share + gap, (index + 1) * share - gap]
        const path = arc(radius, from, to)
        const dots = Math.max(1, Math.round((((to - from) / 360) * 2 * Math.PI * radius) / (line * 1.4)))
        const middle = at(radius, (from + to) / 2)
        const cross = line / 4
        return (
          <g key={step.id} data-piece={step.id} data-look={look}>
            <path
              d={path}
              strokeWidth={line}
              strokeLinecap={crowded ? 'butt' : 'round'}
              className="fill-none stroke-rest"
            />
            {/* It runs along its piece when the Step starts, and glides into its next colour. */}
            <path
              d={path}
              pathLength={100}
              strokeWidth={line}
              strokeLinecap={crowded ? 'butt' : 'round'}
              strokeDasharray="100 200"
              strokeDashoffset={lit ? 0 : 100}
              className={cn(
                'fill-none transition-all duration-700 ease-settle motion-reduce:transition-none',
                looks[look],
                (!lit || isHeld) && 'opacity-0',
                large && look === 'waiting' && 'drop-shadow-alert',
                large && look === 'running' && 'drop-shadow-live',
              )}
            />
            {isHeld && (
              <path
                d={path}
                pathLength={dots}
                strokeWidth={line}
                strokeLinecap="round"
                strokeDasharray="0.001 0.999"
                className="fill-none stroke-alert"
              />
            )}
            {look === 'failed' && (
              <path
                d={`M${middle.x - cross} ${middle.y - cross}l${cross * 2} ${cross * 2}m0 ${-cross * 2}l${-cross * 2} ${cross * 2}`}
                strokeWidth={line / 5}
                strokeLinecap="round"
                className="fill-none stroke-page"
              />
            )}
          </g>
        )
      })}
      {large && run.path.flatMap((part, index) => (isParting(part) ? drawOtherWays(run, part, index, share, gap) : []))}
    </svg>
  )
}

/** A thin line outside the ring for each way that isn't taken. */
function drawOtherWays(run: Run, parting: Parting, index: number, share: number, gap: number) {
  const { before, own } = piecesOf(run, index)
  if (!own) return []
  return parting.branches
    .filter((branch) => branch.id !== parting.taken)
    .map((branch, lane) => (
      <path
        key={branch.id}
        data-way={branch.id}
        d={arc(47.7 + lane * 1.8, before * share + gap, (before + own) * share - gap)}
        strokeWidth="0.9"
        strokeLinecap="round"
        className="fill-none stroke-control"
      />
    ))
}

/** A point on a circle around 50,50. 0 degrees is at the top, and it goes clockwise. */
function at(radius: number, degrees: number) {
  const angle = ((degrees - 90) * Math.PI) / 180
  // Rounded, so that a server and a browser write the same.
  const round = (value: number) => Math.round(value * 100) / 100
  return { x: round(50 + radius * Math.cos(angle)), y: round(50 + radius * Math.sin(angle)) }
}

function arc(radius: number, from: number, to: number) {
  const [start, end] = [at(radius, from), at(radius, to)]
  return `M${start.x} ${start.y}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${end.x} ${end.y}`
}
