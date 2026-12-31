import type { ReactNode } from 'react'

import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type CardProps = {
  /** What it is about. It names the card. */
  title: string
  /** The level of the title: one below the heading it stands under. */
  level?: 2 | 3 | 4
  /** What it says. */
  children?: ReactNode
  /** Buttons for what can be done with it. */
  actions?: ReactNode
  /** Classes to add. */
  className?: string
}

/** A panel for one thing, with its title and what can be done with it. */
export function Card({ title, level = 3, children, actions, className }: CardProps) {
  const Heading = `h${level}` as const
  return (
    // An agent hears the name of the card for every control in it.
    <section
      aria-label={title}
      className={cn(
        'min-w-0 rounded-panel border border-line bg-panel p-6 shadow-raised font-text text-sm text-ink',
        className,
      )}
    >
      <Stack gap={4}>
        <Heading className="text-base font-medium wrap-anywhere">{title}</Heading>
        {children}
        {actions && (
          <Stack direction="across" gap={2} wrap>
            {actions}
          </Stack>
        )}
      </Stack>
    </section>
  )
}
