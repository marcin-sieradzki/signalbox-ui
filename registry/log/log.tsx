import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/signalbox'
import type { Run } from '@/lib/signalbox-run'

export type LogProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** The Run whose Log to show. */
  run: Pick<Run, 'name' | 'log'>
  /** Shows only this many of the newest entries. */
  newest?: number
  /** Shows only what the person or only what the agent did. */
  by?: 'person' | 'agent'
  /** What to call the person: "You" where they see their own Run, or a name where others do. */
  person?: string
  /** Classes to add. */
  className?: string
}

/** What the agent and the person did in a Run, newest first. */
export function Log({ run, newest, by, person = 'You', className, ...props }: LogProps) {
  const entries = run.log
    .map((entry, number) => ({ ...entry, number }))
    .filter((entry) => !by || entry.by === by)
    .reverse()
    .slice(0, newest)
  if (!entries.length) {
    return (
      <p className={cn('font-text text-sm text-ink-quiet', className)} {...props}>
        Nothing has happened yet.
      </p>
    )
  }
  return (
    // A list without markers is no list to Safari unless its role says so.
    <ol
      role="list"
      reversed
      aria-label={`Log of ${run.name}`}
      className={cn('font-text text-sm text-ink', className)}
      {...props}
    >
      {entries.map((entry) => (
        <li key={entry.number} className="flex gap-4 py-1">
          <span className="shrink-0 font-code text-ink-quiet">{entry.at}</span>
          <span className={cn('w-14 shrink-0', entry.by === 'agent' ? 'text-ink-quiet' : 'font-semibold')}>
            {entry.by === 'agent' ? 'Agent' : person}
          </span>
          <span className="min-w-0 wrap-anywhere">{entry.what}</span>
        </li>
      ))}
    </ol>
  )
}
