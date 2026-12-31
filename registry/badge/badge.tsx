import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/signalbox'

/** The same six states a Step has. */
export type Status = 'planned' | 'running' | 'waiting' | 'done' | 'skipped' | 'failed'

/** Six shapes that differ without their colour. */
const shapes: Record<Status, { path: string; className: string; dash?: string }> = {
  planned: { path: 'M8 2.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11', className: 'stroke-ink-quiet', dash: '2 2.3' },
  running: { path: 'M8 2.5A5.5 5.5 0 1 1 2.5 8', className: 'stroke-live stroke-3' },
  waiting: {
    path: 'M8 2a6 6 0 1 1 0 12a6 6 0 1 1 0-12M8 4.5V8.5M8 10.5V11.5',
    className: 'fill-alert stroke-page stroke-2',
  },
  done: { path: 'M2.5 8.5L6.5 12.5L13.5 4', className: 'stroke-ink stroke-2' },
  skipped: { path: 'M3 8H13', className: 'stroke-ink-quiet stroke-2' },
  failed: { path: 'M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5', className: 'stroke-alert stroke-3' },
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
