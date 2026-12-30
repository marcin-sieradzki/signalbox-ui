import type { HTMLAttributes } from 'react'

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

/** Six shapes that differ without their colour. */
const shapes: Record<State, { path: string; className: string; dash?: string }> = {
  planned: { path: 'M8 2.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11', className: 'stroke-ink-quiet', dash: '2 2.3' },
  running: { path: 'M4.5 3L12 8L4.5 13Z', className: 'fill-action stroke-action-edge' },
  waiting: { path: 'M2.5 6H13.5V10H2.5Z', className: 'fill-stop stroke-stop' },
  done: { path: 'M8 3.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9', className: 'stroke-clear stroke-3' },
  skipped: { path: 'M2.5 11C4 3.5 12 3.5 13.5 11', className: 'stroke-ink-quiet stroke-2' },
  failed: { path: 'M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5', className: 'stroke-stop stroke-3' },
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
  const { path, className: look, dash } = shapes[stop.state]
  return (
    <span className={cn('block font-text text-sm text-ink', className)} {...props}>
      {!hideName && <span className="block font-semibold">{stop.name}</span>}
      <span className="inline-flex items-center gap-1.5 text-ink-quiet">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
          <path d={path} strokeDasharray={dash} className={cn('fill-none', look)} />
        </svg>
        {word ?? words[stop.state]}
      </span>
      {stop.note && <span className="block text-ink-quiet">{stop.note}</span>}
    </span>
  )
}
