import type { ReactNode } from 'react'

import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type EmptyStateProps = {
  /** What isn't here: "No runs yet". */
  title: string
  /** The level of the title: one below the heading it stands under. */
  level?: 2 | 3 | 4
  /** What will be here, and how it gets here. */
  children?: ReactNode
  /** The Button that puts the first one here. */
  action?: ReactNode
  /** Classes to add. */
  className?: string
}

/** What to do where there is nothing yet. */
export function EmptyState({ title, level = 3, children, action, className }: EmptyStateProps) {
  const Heading = `h${level}` as const
  return (
    <Stack gap={4} align="center" className={cn('w-full px-4 py-6 text-center font-text text-sm text-ink', className)}>
      {/* A ring that waits for its first Run. */}
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle
          cx="36"
          cy="36"
          r="30"
          pathLength="4"
          strokeWidth="8"
          strokeDasharray="0.72 0.28"
          strokeDashoffset="-0.14"
          strokeLinecap="round"
          className="fill-none stroke-rest"
        />
      </svg>
      <Stack gap={2} align="center">
        <Heading className="font-display text-xl font-medium">{title}</Heading>
        {children && <div className="max-w-xs text-ink-quiet">{children}</div>}
      </Stack>
      {action}
    </Stack>
  )
}
