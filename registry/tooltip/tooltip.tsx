'use client'

import type { ReactElement } from 'react'

import {
  Tooltip as UiSdkTooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
  type TooltipOptions,
} from '@ui-sdk/react/tooltip'

import { cn } from '@/lib/signalbox'

export type TooltipProps = Pick<TooltipOptions, 'open' | 'defaultOpen' | 'shortcut'> & {
  /** The button's name, in a word or two. Screen readers and agents get it as the name of the button too. */
  label: string
  /** The button, holding only an icon. */
  children: ReactElement<{ 'aria-label'?: string }>
  /** The side of the button it opens on. It takes the other one if there is no room. */
  side?: 'top' | 'bottom' | 'start' | 'end'
  /** Classes to add to the tooltip. */
  className?: string
}

/** The name of a button that shows only an icon, for a person who rests on it or reaches it by keyboard. */
export function Tooltip({ label, children, side = 'top', className, ...props }: TooltipProps) {
  return (
    <UiSdkTooltip type="label" {...props}>
      {/* The name is on the button itself as well: it is there before the page runs, and in every agent's list. */}
      <TooltipTrigger aria-label={label} render={children} />
      <TooltipContent
        side={side}
        sideOffset={8}
        collisionPadding={8}
        className={cn(
          'rounded-control bg-strong px-2.5 py-1.5 font-text text-xs font-semibold text-on-strong',
          'transition-all duration-150 ease-settle motion-reduce:transition-none data-instant:transition-none',
          'data-ending-style:opacity-0 data-starting-style:opacity-0',
          'data-[side=bottom]:data-starting-style:-translate-y-1 data-[side=top]:data-starting-style:translate-y-1',
          className,
        )}
      >
        {label}
        {props.shortcut && <TooltipShortcut className="ms-2 font-code font-medium" />}
      </TooltipContent>
    </UiSdkTooltip>
  )
}
