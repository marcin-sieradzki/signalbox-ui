import type { ReactNode } from 'react'

import { StatusShape } from '@/components/ui/badge'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

const kinds = {
  problem: { status: 'waiting', edge: 'border-alert', title: 'text-alert' },
  done: { status: 'done', edge: 'border-live', title: 'text-live' },
  note: { status: undefined, edge: 'border-control', title: 'text-ink' },
} as const

export type AlertProps = {
  /** What it is about. A `problem` is read out at once, the others when the screen reader has a moment. */
  kind: 'problem' | 'done' | 'note'
  /** What happened, in a few words. */
  title: ReactNode
  /** Why, and what a person can do about it. */
  children?: ReactNode
  /** A Button that puts it right. */
  action?: ReactNode
  /** Classes to add. */
  className?: string
}

/** A message in the page about what went wrong, or went well. */
export function Alert({ kind, title, children, action, className }: AlertProps) {
  const { status, edge, title: look } = kinds[kind]
  return (
    <div
      role={kind === 'problem' ? 'alert' : 'status'}
      className={cn('w-full rounded-panel border bg-panel p-5 font-text text-sm text-ink', edge, className)}
    >
      <Stack direction="across" gap={3} align="start">
        {status && <StatusShape status={status} className="mt-0.5" />}
        <Stack gap={3} align="start" className="min-w-0 flex-1">
          <div>
            <p className={cn('font-medium', look)}>{title}</p>
            {children && <div>{children}</div>}
          </div>
          {action}
        </Stack>
      </Stack>
    </div>
  )
}
