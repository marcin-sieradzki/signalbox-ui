'use client'

import { useLayoutEffect, useRef, useState, type HTMLAttributes, type MouseEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'
import { currentStop, runState, type Run } from '@/lib/signalbox-run'

/** What was pressed, ready for `act` once it has a time. It names the Ask or the Hold that was on screen. */
export type SignalPress =
  | { by: 'person'; do: 'approve'; ask: number }
  | { by: 'person'; do: 'release'; hold: number }
  | { by: 'person' | 'agent'; do: 'hold' }

export type SignalProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children' | 'onPress'> & {
  /** The Run to control. */
  run: Run
  /**
   * Gets each press. Give it to `act`, or send it to the server that keeps the Run. Return the reason if it
   * is refused, and the Signal shows it. While a Promise is open, the button shows that it is working.
   */
  onPress: (press: SignalPress) => string | undefined | Promise<string | undefined>
  /** Classes to add. */
  className?: string
}

/** Where a person lets a Run go on or stops it: Approve, Hold and Release. */
export function Signal({ run, onPress, className, ...props }: SignalProps) {
  const [refused, setRefused] = useState<string>()
  const { state, word, title, note } = says(run)
  const stop = currentStop(run)
  const over = state === 'arrived' || state === 'failed'
  const box = useRef<HTMLDivElement>(null)
  const inside = useRef(false)

  // The buttons go when the Run ends. A person who was on one stays here, not at the top of the page.
  useLayoutEffect(() => {
    if (over && inside.current && !box.current?.contains(document.activeElement)) box.current?.focus()
  }, [over])

  const press = async (what: SignalPress) => {
    setRefused(undefined)
    setRefused(await onPress(what))
  }
  /** Says which Run and Stop, so that no two buttons on a Board share a name. */
  const named = (verb: string) => `${verb} ${stop?.name}, ${run.name}`
  const ask = state === 'waiting' ? stop?.ask : undefined
  const { hold } = run
  return (
    <div
      ref={box}
      role="group"
      aria-label={`Signal for ${run.name}`}
      tabIndex={-1}
      onFocus={() => {
        inside.current = true
      }}
      onBlur={(event) => {
        // A button that is taken away has nothing that focus goes to next.
        if (event.relatedTarget) inside.current = false
      }}
      className={cn(
        'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
      {...props}
    >
      <Stack direction={{ base: 'down', sm: 'across' }} gap={{ base: 4, sm: 6 }} justify="between">
        <Stack direction="across" gap={4} className="min-w-0">
          <Lamps state={state} />
          <Stack gap={1} className="min-w-0">
            <p className={cn('font-bold', state === 'running' || state === 'arrived' ? 'text-clear' : 'text-stop')}>
              {word}
            </p>
            <p className="font-display text-xl font-semibold wrap-anywhere">{title}</p>
            {note && <p className="text-ink-quiet">{note}</p>}
          </Stack>
        </Stack>
        {!over && (
          <Stack direction="across" gap={3} align="start" className="shrink-0">
            <Button
              kind="action"
              aria-label={named('Approve')}
              data-agent-confirm={ask && `Approves: ${ask.question}`}
              disabled={!ask}
              focusableWhenDisabled
              onClick={() => ask && press({ by: 'person', do: 'approve', ask: ask.number })}
            >
              Approve
            </Button>
            {/* One button for both, so that it keeps its focus. */}
            <Button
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
          </Stack>
        )}
      </Stack>
      <p role="alert" className={cn(refused && 'mt-3 text-stop')}>
        {refused}
      </p>
    </div>
  )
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
