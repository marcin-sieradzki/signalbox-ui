'use client'

import { useId, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type MouseEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'
import { currentParting, currentStop, runState, whyNotReroute, type Run } from '@/lib/signalbox-run'

/** What was pressed, ready for `act` once it has a time. It names the Ask or the Hold that was on screen. */
export type SignalPress =
  | { by: 'person'; do: 'approve'; ask: number }
  | { by: 'person'; do: 'release'; hold: number }
  | { by: 'person'; do: 'reroute'; to: string }
  | { by: 'person' | 'agent'; do: 'hold' }

export type SignalProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children' | 'onPress'> & {
  /** The Run to control. */
  run: Run
  /**
   * Gets each press. Give it to `act`, or send it to the server that keeps the Run. Return the reason if it
   * is refused, and the Signal shows it. While a Promise is open, the button shows that it is working.
   */
  onPress: (press: SignalPress) => string | undefined | Promise<string | undefined>
  /**
   * Where this one is, when a Run has a second Signal on the page: "the chat". It joins the names of the
   * buttons, so that no two share one.
   */
  place?: string
  /** Leaves out the lamps and the word beside them, where the state already stands above it. */
  compact?: boolean
  /** Classes to add. */
  className?: string
}

/** Where a person lets a Run go on, stops it or sends it another way. */
export function Signal({ run, onPress, place, compact, className, ...props }: SignalProps) {
  const [refused, setRefused] = useState<string>()
  const { state, word, title, note } = says(run)
  const stop = currentStop(run)
  // One that failed is closed for good. The others stay in sight, and say why once it is too late.
  const ways = waysFrom(run)
  const tooLate = ways.find((way) => way.why)?.why
  const over = state === 'arrived' || state === 'failed'
  const buttons = !over || ways.length > 0
  const reason = useId()
  const stay = useStay(over)

  const press = async (what: SignalPress) => {
    setRefused(undefined)
    setRefused(await onPress(what))
  }
  /** Says which Run and Stop, so that no two buttons on a Board share a name. */
  const suffix = `${run.name}${place ? `, in ${place}` : ''}`
  const named = (verb: string) => `${verb} ${stop?.name}, ${suffix}`
  const ask = state === 'waiting' ? stop?.ask : undefined
  const { hold } = run
  return (
    <div
      {...stay}
      role="group"
      aria-label={`Signal for ${suffix}`}
      className={cn(
        'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
      {...props}
    >
      {/* The buttons go under the question where there is no room beside it, however wide the screen is. */}
      <Stack direction="across" gap={{ base: 4, sm: 6 }} justify="between" wrap>
        <Stack direction="across" gap={4} className="min-w-0 flex-1 basis-56">
          {!compact && <Lamps state={state} />}
          <Stack gap={1} className="min-w-0">
            {!compact && (
              <p className={cn('font-bold', state === 'running' || state === 'arrived' ? 'text-clear' : 'text-stop')}>
                {word}
              </p>
            )}
            <p className={cn('font-semibold wrap-anywhere', compact ? 'text-base' : 'font-display text-xl')}>{title}</p>
            {note && <p className="text-ink-quiet">{note}</p>}
          </Stack>
        </Stack>
        {buttons && (
          <Stack direction="across" gap={3} align="start" wrap>
            {!over && (
              <Button
                key="approve"
                kind="action"
                aria-label={named('Approve')}
                data-agent-confirm={ask && `Approves: ${ask.question}`}
                disabled={!ask}
                focusableWhenDisabled
                onClick={() => ask && press({ by: 'person', do: 'approve', ask: ask.number })}
              >
                Approve
              </Button>
            )}
            {!over && (
              // One button for both, so that it keeps its focus.
              <Button
                key="hold"
                aria-label={named(hold ? 'Release' : 'Hold')}
                data-agent-confirm={hold && `Lets ${run.name} go on`}
                onClick={(event: MouseEvent, { source }) => {
                  if (!hold) return press({ by: source === 'agent' ? 'agent' : 'person', do: 'hold' })
                  // The second half of a double click on Hold.
                  if (event.detail > 1) return
                  return press({ by: 'person', do: 'release', hold: hold.number })
                }}
              >
                {hold ? 'Release' : 'Hold'}
              </Button>
            )}
            {ways.map((way, index) => (
              <Button
                key={index}
                kind={state === 'failed' && index === 0 ? 'action' : 'line'}
                aria-label={`Reroute to ${way.name}, ${suffix}`}
                aria-describedby={way.why ? reason : undefined}
                data-agent-confirm={`Sends ${run.name} by ${way.name} instead`}
                disabled={Boolean(way.why)}
                focusableWhenDisabled
                onClick={(event: MouseEvent) => {
                  // The second half of a double click would send it back again.
                  if (event.detail > 1) return
                  return press({ by: 'person', do: 'reroute', to: way.id })
                }}
              >
                Reroute to {way.name}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
      {tooLate && (
        <p id={reason} className="mt-3 text-ink-quiet">
          The run can no longer change its way. {tooLate}
        </p>
      )}
      <p role="alert" className={cn(refused && 'mt-3 text-stop')}>
        {refused}
      </p>
    </div>
  )
}

/**
 * For a box whose buttons can go away: once `gone` changes, a person who was on one stays at the box, not at
 * the top of the page. Spread it on the box.
 */
export function useStay(gone: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const inside = useRef(false)
  useLayoutEffect(() => {
    if (gone && inside.current && !ref.current?.contains(document.activeElement)) ref.current?.focus()
  }, [gone])
  return {
    ref,
    tabIndex: -1,
    onFocus: () => {
      inside.current = true
    },
    onBlur: (event: FocusEvent) => {
      // A button that is taken away has nothing that focus goes to next.
      if (event.relatedTarget) inside.current = false
    },
  }
}

/** The other ways at the parting the Run is at. */
function waysFrom(run: Run) {
  const parting = currentParting(run)
  if (!parting) return []
  const others = parting.branches.filter(
    ({ id, stops }) => id !== parting.taken && !stops.some((stop) => stop.state === 'failed'),
  )
  return others.map(({ id, name }) => ({ id, name, why: whyNotReroute(run, id) }))
}

function says(run: Run) {
  const state = runState(run)
  const stop = currentStop(run)
  if (!stop) return { state, word: 'Arrived', title: `${run.name} has arrived` }
  if (state === 'failed') return { state, word: 'Failed', title: `${stop.name} failed`, note: stop.note }
  if (state === 'held') {
    return stop.state === 'running'
      ? {
          state,
          word: 'Held',
          title: `Held after ${stop.name}`,
          note: `${stop.name} is still running and finishes first.`,
        }
      : { state, word: 'Held', title: `Held before ${stop.name}`, note: 'Nothing starts until you release it.' }
  }
  if (state === 'waiting') return { state, word: 'Needs you', title: stop.ask?.question, note: stop.ask?.note }
  if (stop.state === 'running') return { state, word: 'Running', title: stop.name, note: stop.note }
  return { state, word: 'Clear', title: `${stop.name} is next`, note: stop.ask?.approved ? 'Approved.' : undefined }
}

/** A bar for stop and a ring for go: they differ in shape and in place, not only in colour. */
function Lamps({ state }: { state: ReturnType<typeof runState> }) {
  const go = state === 'running' || state === 'arrived'
  return (
    <svg width="22" height="44" viewBox="0 0 22 44" aria-hidden="true" className="shrink-0">
      <path d="M1 1H21V43H1Z" className="fill-panel stroke-ink stroke-2" />
      {state === 'failed' ? (
        <path d="M6 7.5L16 17.5M16 7.5L6 17.5" className="stroke-stop stroke-3" />
      ) : (
        <path d="M5 10H17V15H5Z" className={cn('transition-colors duration-300', go ? 'fill-rail' : 'fill-stop')} />
      )}
      <circle
        cx="11"
        cy="31"
        r="5"
        className={cn('fill-none stroke-3 transition-colors duration-300', go ? 'stroke-clear' : 'stroke-rail')}
      />
    </svg>
  )
}
