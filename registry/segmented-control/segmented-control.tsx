'use client'

import type { ReactNode } from 'react'

import {
  SegmentedControl as UiSdkSegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  type SegmentedControlOptions,
} from '@ui-sdk/react/segmented-control'

import { cn } from '@/lib/signalbox'

const row = 'relative flex w-full rounded-control bg-well p-1 font-text text-sm font-semibold text-ink'
const item = 'flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-control px-3 whitespace-nowrap'

export type SegmentedControlProps = Omit<SegmentedControlOptions<string>, 'orientation' | 'onValueChange'> & {
  /** Runs when a person or an agent chooses another one. */
  onValueChange?: (value: string) => void
  /** What a person can choose from, in the order to show it. Two to five, each a word or two. */
  options: { value: string; label: ReactNode; disabled?: boolean }[]
  /** Names the control where it isn't in a Field. */
  'aria-label'?: string
  /** Classes to add. */
  className?: string
}

/** Switches between a few views of the same thing. One is always on. */
export function SegmentedControl({ options, onValueChange, className, ...props }: SegmentedControlProps) {
  return (
    <UiSdkSegmentedControl
      onValueChange={(value: string | null) => value !== null && onValueChange?.(value)}
      className={cn(row, className)}
      {...props}
    >
      {options.map(({ value, label, disabled }) => (
        <SegmentedControlItem
          key={value}
          value={value}
          disabled={disabled}
          className={cn(
            item,
            'relative cursor-pointer outline-ink after:absolute after:-inset-1 focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2',
            'data-disabled:cursor-not-allowed data-disabled:text-ink-quiet',
          )}
        >
          {label}
        </SegmentedControlItem>
      ))}
      {/* The names once more, in the colours of the one that is on, and cut to its shape. Only the cut moves. */}
      <SegmentedControlIndicator
        className="pointer-events-none absolute inset-0 bg-strong text-on-strong transition-all duration-300 ease-settle motion-reduce:transition-none"
        style={{
          clipPath:
            'inset(var(--segmented-control-indicator-top) var(--segmented-control-indicator-right) var(--segmented-control-indicator-bottom) var(--segmented-control-indicator-left) round var(--radius-control))',
        }}
      >
        <span aria-hidden="true" className="flex size-full p-1">
          {options.map(({ value, label }) => (
            <span key={value} className={item}>
              {label}
            </span>
          ))}
        </span>
      </SegmentedControlIndicator>
    </UiSdkSegmentedControl>
  )
}
