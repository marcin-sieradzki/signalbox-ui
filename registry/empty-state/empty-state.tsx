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
      {/* A Track with one Stop that waits for its first Run. */}
      <svg width="200" height="36" viewBox="0 0 200 36" aria-hidden="true" className="max-w-full">
        <path d="M0 18H200" strokeWidth="8" strokeDasharray="32 4" className="fill-none stroke-rail" />
        <path d="M92 4H108V32H92Z" className="fill-panel stroke-ink-quiet stroke-2" />
      </svg>
      <Stack gap={2} align="center">
        <Heading className="font-display text-xl font-semibold">{title}</Heading>
        {children && <div className="max-w-xs text-ink-quiet">{children}</div>}
      </Stack>
      {action}
    </Stack>
  )
}
