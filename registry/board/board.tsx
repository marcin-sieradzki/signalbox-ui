'use client'

import { useState, type HTMLAttributes } from 'react'

import { Button } from '@/components/ui/button'
import { Log } from '@/components/ui/log'
import { Signal, type SignalPress } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { Stop } from '@/components/ui/stop'
import { Track } from '@/components/ui/track'
import { cn } from '@/lib/signalbox'
import { runState, type Run, type RunState, type Stop as RunStop } from '@/lib/signalbox-run'

export type BoardProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children' | 'onPress'> & {
  /** The Runs to show, in an order that stays the same while they move. */
  runs: Run[]
  /** Gets each press and the Run it is for. As with Signal, return the reason if it is refused. */
  onPress: (press: SignalPress, run: Run) => string | undefined | Promise<string | undefined>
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
  const signal = run && <Signal key={run.id} run={run} onPress={(press) => onPress(press, run)} />
  return (
    <section
      aria-label={label}
      className={cn('overflow-hidden rounded-panel border border-line bg-panel font-text text-sm text-ink', className)}
      {...props}
    >
      <Stack
        direction="across"
        gap={3}
        align="center"
        justify="between"
        wrap
        className="min-h-16 border-b border-line px-5 py-2"
      >
        <p role="status" className="font-semibold">
          {needy.length
            ? `${needy.length} of ${runs.length} ${needy.length === 1 ? 'needs' : 'need'} you`
            : 'No run needs you'}
        </p>
        {nextNeedy && <Button onClick={() => choose(nextNeedy.id)}>Show {nextNeedy.name}</Button>}
      </Stack>
      <ul role="list" className="overflow-x-auto" style={squares}>
        {runs.map((one) => (
          <li key={one.id} className="border-b border-line sm:min-w-3xl">
            <Button
              aria-pressed={one.id === run?.id}
              onClick={() => choose(one.id)}
              className={cn(
                'w-full justify-start rounded-none border-0 border-l-3 border-transparent px-5 py-2 text-left hover:border-line',
                'focus-visible:-outline-offset-2',
                one.id === run?.id && 'border-action-edge bg-well hover:border-action-edge',
              )}
            >
              <RunLine run={one} />
            </Button>
            {one.id === run?.id && <Stack className="border-t border-line bg-page p-5 sm:hidden">{signal}</Stack>}
            <Track
              run={one}
              direction={{ base: 'down', sm: 'across' }}
              className={cn('px-5 py-4', one.id !== run?.id && 'hidden sm:block')}
            />
          </li>
        ))}
      </ul>
      {run && (
        <Stack direction={{ base: 'down', lg: 'across' }} gap={0} className="bg-page">
          {/* On a phone the controls are above the Track, where a thumb finds them without scrolling. */}
          <Stack className="hidden p-5 sm:flex lg:flex-2">{signal}</Stack>
          <Stack className="border-line p-5 sm:border-t lg:flex-1 lg:border-t-0 lg:border-l">
            <Log run={run} newest={4} person={person} />
          </Stack>
        </Stack>
      )}
    </section>
  )
}

/** The squared paper of a signal panel. */
const squares = {
  backgroundImage:
    'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)',
  backgroundSize: '3rem 3rem',
}

const looks: Record<RunState, { state: RunStop['state']; word?: string }> = {
  running: { state: 'running' },
  waiting: { state: 'waiting' },
  held: { state: 'waiting', word: 'Held' },
  arrived: { state: 'done', word: 'Arrived' },
  failed: { state: 'failed' },
}

function RunLine({ run }: { run: Run }) {
  const { state, word } = looks[runState(run)]
  return <Stop stop={{ name: run.name, state }} word={word} className="flex items-center gap-3" />
}
