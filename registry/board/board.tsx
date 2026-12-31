'use client'

import { useState, type HTMLAttributes } from 'react'

import { Button } from '@/components/ui/button'
import { Log } from '@/components/ui/log'
import { Approval, type ApprovalPress } from '@/components/ui/approval'
import { Stack } from '@/components/ui/stack'
import { Step } from '@/components/ui/step'
import { MiniRing, Ring } from '@/components/ui/ring'
import { cn } from '@/lib/signalbox'
import { runState, type Run, type RunState, type Step as RunStep } from '@/lib/signalbox-run'

export type BoardProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children' | 'onPress'> & {
  /** The Runs to show, in an order that stays the same while they move. */
  runs: Run[]
  /** Gets each press and the Run it is for. As with Approval, return the reason if it is refused. */
  onPress: (press: ApprovalPress, run: Run) => string | undefined | Promise<string | undefined>
  /** What the Runs are, for a screen reader. */
  label?: string
  /** What the Log calls the person. */
  person?: string
  /** Classes to add. */
  className?: string
}

/** Several Runs together, with the controls and the Log of the one a person is looking at. */
export function Board({ runs, onPress, label = 'Runs', person, className, ...props }: BoardProps) {
  const needy = runs.filter((run) => runState(run) === 'waiting')
  // It never moves on by itself: a person about to press Approve would then approve something else.
  const [chosen, choose] = useState(() => (needy[0] ?? runs[0])?.id)
  const run = runs.find(({ id }) => id === chosen) ?? runs[0]
  const nextNeedy = needy.find(({ id }) => id !== run?.id)
  return (
    <section aria-label={label} className={cn('@container min-w-0 font-text text-sm text-ink', className)} {...props}>
      <Stack gap={8}>
        <Stack gap={4}>
          <Stack direction="across" gap={3} align="center" justify="between" wrap className="min-h-11">
            <p role="status" className="font-medium">
              {needy.length
                ? `${needy.length} of ${runs.length} ${needy.length === 1 ? 'needs' : 'need'} you`
                : 'No run needs you'}
            </p>
            {nextNeedy && <Button onClick={() => choose(nextNeedy.id)}>Show {nextNeedy.name}</Button>}
          </Stack>
          <ul role="list" className="grid grid-cols-3 gap-2 @xl:grid-cols-2 @xl:gap-3 @3xl:grid-cols-3">
            {runs.map((one) => (
              <li key={one.id} className="min-w-0">
                <Button
                  aria-pressed={one.id === run?.id}
                  onClick={() => choose(one.id)}
                  className={cn(
                    'size-full justify-start rounded-panel bg-panel p-2 text-left whitespace-normal hover:bg-raised @xl:p-4',
                    one.id === run?.id && 'border-ink bg-raised',
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-3 @xl:flex-row @xl:items-center">
                    <MiniRing run={one} className="size-12 shrink-0" />
                    <RunLine run={one} />
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </Stack>
        {run && (
          <>
            <Ring key={run.id} run={run}>
              <Approval run={run} align="center" onPress={(press) => onPress(press, run)} />
            </Ring>
            <Stack className="mx-auto w-full max-w-xl">
              <Log run={run} newest={4} person={person} />
            </Stack>
          </>
        )}
      </Stack>
    </section>
  )
}

const looks: Record<RunState, { state: RunStep['state']; word?: string }> = {
  running: { state: 'running' },
  waiting: { state: 'waiting' },
  held: { state: 'waiting', word: 'Held' },
  finished: { state: 'done', word: 'Finished' },
  failed: { state: 'failed' },
}

function RunLine({ run }: { run: Run }) {
  const { state, word } = looks[runState(run)]
  return <Step step={{ name: run.name, state }} word={word} className="min-w-0 wrap-anywhere" />
}
