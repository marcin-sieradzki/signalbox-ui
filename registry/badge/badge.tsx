import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/signalbox'

/** The same six states a Stop has. */
export type Status = 'planned' | 'running' | 'waiting' | 'done' | 'skipped' | 'failed'

/** Six shapes that differ without their colour. */
const shapes: Record<Status, { path: string; className: string; dash?: string }> = {
  planned: { path: 'M8 2.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11', className: 'stroke-ink-quiet', dash: '2 2.3' },
  running: { path: 'M4.5 3L12 8L4.5 13Z', className: 'fill-action stroke-action-edge' },
  waiting: { path: 'M2.5 6H13.5V10H2.5Z', className: 'fill-stop stroke-stop' },
  done: { path: 'M8 3.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9', className: 'stroke-clear stroke-3' },
  skipped: { path: 'M2.5 11C4 3.5 12 3.5 13.5 11', className: 'stroke-ink-quiet stroke-2' },
  failed: { path: 'M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5', className: 'stroke-stop stroke-3' },
}

/** The shape of a status. It always stands beside a word that says the same. */
export function StatusShape({ status, className }: { status: Status; className?: string }) {
  const { path, className: look, dash } = shapes[status]
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={cn('shrink-0', className)}>
      <path d={path} strokeDasharray={dash} className={cn('fill-none', look)} />
    </svg>
  )
}

export type BadgeProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** Where it stands. It chooses the shape and its colour. */
  status: Status
  /** The same in a word or two: "Joined". */
  children: ReactNode
  /** Classes to add. */
  className?: string
}

/** Where something stands, as a shape and a word. */
export function Badge({ status, children, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 align-middle font-text text-sm whitespace-nowrap text-ink',
        className,
      )}
      {...props}
    >
      <StatusShape status={status} />
      {children}
    </span>
  )
}
