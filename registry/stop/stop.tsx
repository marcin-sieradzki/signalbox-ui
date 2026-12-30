import type { HTMLAttributes } from 'react'

import { StatusShape } from '@/components/ui/badge'
import { cn } from '@/lib/signalbox'
import type { Stop as RunStop } from '@/lib/signalbox-run'

type State = RunStop['state']

const words: Record<State, string> = {
  planned: 'Planned',
  running: 'Running',
  waiting: 'Needs you',
  done: 'Done',
  skipped: 'Skipped',
  failed: 'Failed',
}

export type StopProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** The Stop to show, from a Run. */
  stop: Pick<RunStop, 'name' | 'state' | 'note'>
  /** Says something more exact than the state's own word, such as "Held". It is never left out. */
  word?: string
  /** Leaves the name out where it stands next to this already, such as in a table with a column for it. */
  hideName?: boolean
  /** Classes to add. */
  className?: string
}

/** One step of a Run: its name, and its state as a shape and a word. */
export function Stop({ stop, word, hideName, className, ...props }: StopProps) {
  return (
    <span className={cn('block font-text text-sm text-ink', className)} {...props}>
      {!hideName && <span className="block font-semibold">{stop.name}</span>}
      <span className="inline-flex items-center gap-1.5 text-ink-quiet">
        <StatusShape status={stop.state} />
        {word ?? words[stop.state]}
      </span>
      {stop.note && <span className="block text-ink-quiet">{stop.note}</span>}
    </span>
  )
}
