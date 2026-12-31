'use client'

import type { ReactElement, ReactNode } from 'react'

import { Popover as UiSdkPopover, PopoverContent, PopoverTrigger, type PopoverOptions } from '@ui-sdk/react/popover'

import { cn } from '@/lib/signalbox'

/** What Popover and Menu share. */
export const popoverLook = cn(
  'w-full max-w-xs overflow-y-auto rounded-panel border border-line bg-raised shadow-panel',
  'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
  'transition-all duration-200 ease-settle motion-reduce:transition-none',
  'data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0',
  'data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2',
)

export type PopoverProps = Pick<PopoverOptions, 'open' | 'defaultOpen' | 'dismissible' | 'onDismissAttempt'> & {
  /** The button that opens it. */
  trigger: ReactElement
  /** Names it, for people who can't see it and for agents. */
  label: string
  /** The controls in it. */
  children: ReactNode
  /** The side of the button it opens on. It takes the other one if there is no room. */
  side?: 'top' | 'bottom' | 'start' | 'end'
  /** Which ends of the two line up. */
  align?: 'start' | 'center' | 'end'
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add to the panel. */
  className?: string
}

/** A few controls beside the button that opens them. The page stays usable, and leaving it closes it. */
export function Popover({
  trigger,
  label,
  children,
  side = 'bottom',
  align = 'start',
  onOpenChange,
  className,
  ...props
}: PopoverProps) {
  return (
    <UiSdkPopover onOpenChange={(open) => onOpenChange?.(open)} {...props}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        aria-label={label}
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={16}
        className={cn(popoverLook, 'p-4', className)}
        style={{ maxHeight: 'var(--available-height)' }}
      >
        {children}
      </PopoverContent>
    </UiSdkPopover>
  )
}
