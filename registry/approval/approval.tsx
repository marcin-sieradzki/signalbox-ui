'use client'

import { useId, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type MouseEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'
import { currentParting, currentStep, runState, whyNotSwitch, type Run } from '@/lib/signalbox-run'

/** What was pressed, ready for `act` once it has a time. It names the Ask or the Hold that was on screen. */
export type ApprovalPress =
  | { by: 'person'; do: 'approve'; ask: number }
  | { by: 'person'; do: 'release'; hold: number }
  | { by: 'person'; do: 'switch-way'; to: string }
  | { by: 'person' | 'agent'; do: 'hold' }

export type ApprovalProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children' | 'onPress'> & {
  /** The Run to control. */
  run: Run
  /**
   * Gets each press. Give it to `act`, or send it to the server that keeps the Run. Return the reason if it
   * is refused, and the Approval shows it. While a Promise is open, the button shows that it is working.
   */
  onPress: (press: ApprovalPress) => string | undefined | Promise<string | undefined>
  /**
   * Where this one is, when a Run has a second Approval on the page: "the chat". It joins the names of the
   * buttons, so that no two share one.
   */
  place?: string
  /** `center` is for the middle of a large Ring, which shows the state as well. */
  align?: 'start' | 'center'
  /** Leaves out the light and the word beside them, where the state already stands above it. */
  compact?: boolean
  /** Classes to add. */
  className?: string
}

/** Where a person lets a Run go on, stops it or sends it another way. */
export function Approval({ run, onPress, place, align = 'start', compact, className, ...props }: ApprovalProps) {
  const [refused, setRefused] = useState<string>()
  const { state, word, title, note } = says(run)
  const step = currentStep(run)
  // One that failed is closed for good. The others stay in sight, and say why once it is too late.
  const ways = waysFrom(run)
  const tooLate = ways.find((way) => way.why)?.why
  const centred = align === 'center'
  const over = state === 'finished' || state === 'failed'
  // In the ring there is only room for what can still be done.
  const offered = centred ? ways.filter((way) => !way.why) : ways
  const buttons = !over || offered.length > 0
  const reason = useId()
  const stay = useStay(`${over} ${offered.length}`)

  const press = async (what: ApprovalPress) => {
    setRefused(undefined)
    setRefused(await onPress(what))
  }
  /** Says which Run and Step, so that no two buttons on a Board share a name. */
  const suffix = `${run.name}${place ? `, in ${place}` : ''}`
  const named = (verb: string) => `${verb} ${step?.name}, ${suffix}`
  const ask = state === 'waiting' ? step?.ask : undefined
  const { hold } = run
  return (
    <div
      {...stay}
      role="group"
      aria-label={`Approval for ${suffix}`}
      className={cn(
        'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
      {...props}
    >
      {/* The buttons go under the question where there is no room beside it, however wide the screen is. */}
      <Stack
        direction={centred ? 'down' : 'across'}
        gap={centred ? { base: 3, sm: 6 } : { base: 4, sm: 6 }}
        align={centred ? 'center' : 'start'}
        justify="between"
        wrap={!centred}
      >
        <Stack
          gap={centred ? { base: 1, sm: 2 } : 1}
          className={cn('min-w-0', centred ? 'text-center' : 'flex-1 basis-56')}
        >
          {!compact && (
            <Stack direction="across" gap={2} align="center" justify={centred ? 'center' : 'start'}>
              <Light state={state} />
              <p className={cn('font-medium', looks[state].text)}>{word}</p>
            </Stack>
          )}
          <p
            className={cn(
              'font-medium wrap-anywhere text-balance',
              compact ? 'text-base' : 'font-display text-xl tracking-display',
              centred && 'text-xl @xl:text-4xl',
            )}
          >
            {title}
          </p>
          {note && <p className="text-balance text-ink-quiet">{note}</p>}
        </Stack>
        {buttons && (
          <Stack direction="across" gap={centred ? 2 : 3} align="start" justify={centred ? 'center' : 'start'} wrap>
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
            {offered.map((way, index) => (
              <Button
                key={index}
                kind={state === 'failed' && index === 0 ? 'action' : 'line'}
                aria-label={`Use ${way.name}, ${suffix}`}
                aria-describedby={way.why ? reason : undefined}
                data-agent-confirm={`Sends ${run.name} by ${way.name} instead`}
                disabled={Boolean(way.why)}
                focusableWhenDisabled
                onClick={(event: MouseEvent) => {
                  // The second half of a double click would send it back again.
                  if (event.detail > 1) return
                  return press({ by: 'person', do: 'switch-way', to: way.id })
                }}
              >
                Use {way.name}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
      {tooLate && !centred && (
        <p id={reason} className="mt-3 text-ink-quiet">
          The run can no longer change its way. {tooLate}
        </p>
      )}
      <p role="alert" className={cn(refused && 'mt-3 text-alert', centred && 'text-center')}>
        {refused}
      </p>
    </div>
  )
}

/**
 * For a box whose buttons can go away: once `gone` changes, a person who was on one stays at the box, not at
 * the top of the page. Spread it on the box.
 */
export function useStay(gone: boolean | string) {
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
    ({ id, steps }) => id !== parting.taken && !steps.some((step) => step.state === 'failed'),
  )
  return others.map(({ id, name }) => ({ id, name, why: whyNotSwitch(run, id) }))
}

function says(run: Run) {
  const state = runState(run)
  const step = currentStep(run)
  if (!step) return { state, word: 'Finished', title: `${run.name} has finished` }
  if (state === 'failed') return { state, word: 'Failed', title: `${step.name} failed`, note: step.note }
  if (state === 'held') {
    return step.state === 'running'
      ? {
          state,
          word: 'Held',
          title: `Held after ${step.name}`,
          note: `${step.name} is still running and finishes first.`,
        }
      : { state, word: 'Held', title: `Held before ${step.name}`, note: 'Nothing starts until you release it.' }
  }
  if (state === 'waiting') return { state, word: 'Needs you', title: step.ask?.question, note: step.ask?.note }
  if (step.state === 'running') return { state, word: 'Running', title: step.name, note: step.note }
  return { state, word: 'Ready', title: `${step.name} is next`, note: step.ask?.approved ? 'Approved.' : undefined }
}

const looks: Record<ReturnType<typeof runState>, { text: string; light: string }> = {
  running: { text: 'text-live', light: 'stroke-live' },
  waiting: { text: 'text-alert', light: 'fill-alert stroke-alert' },
  held: { text: 'text-alert', light: 'stroke-alert' },
  finished: { text: 'text-ink', light: 'fill-ink stroke-ink' },
  failed: { text: 'text-alert', light: 'stroke-alert' },
}

/** A small ring in the state's own shape: open at work, full when it asks, in dots while held, crossed out if it failed. */
function Light({ state }: { state: ReturnType<typeof runState> }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <path
        d={state === 'failed' ? 'M2 2L12 12M12 2L2 12' : 'M7 2A5 5 0 1 1 7 12A5 5 0 1 1 7 2'}
        strokeDasharray={state === 'held' ? '0.1 5.13' : undefined}
        strokeLinecap="round"
        className={cn('fill-none stroke-3 transition-colors duration-300', looks[state].light)}
      />
    </svg>
  )
}
