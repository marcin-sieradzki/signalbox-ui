'use client'

import type { ReactNode } from 'react'

import { Radio, RadioGroup as UiSdkRadioGroup, RadioIndicator, type RadioGroupOptions } from '@ui-sdk/react/radio'

import { cn } from '@/lib/signalbox'

export type RadioGroupProps = RadioGroupOptions<string> & {
  /** What a person can choose from, in the order to show it. */
  options: { value: string; label: ReactNode; disabled?: boolean }[]
  /** Names the group where it isn't in a Field. */
  'aria-label'?: string
  /** Classes to add. */
  className?: string
}

/** One choice out of a few, with all of them in sight. Put it in a Field, which names it. */
export function RadioGroup({ options, className, ...props }: RadioGroupProps) {
  return (
    <UiSdkRadioGroup className={cn('flex flex-col font-text text-sm font-medium text-ink', className)} {...props}>
      {options.map(({ value, label, disabled }) => (
        <label
          key={value}
          className="flex min-h-11 cursor-pointer items-center gap-2.5 has-data-disabled:cursor-not-allowed has-data-disabled:text-ink-quiet"
        >
          <Radio
            value={value}
            disabled={disabled}
            className={cn(
              'group/radio flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-control bg-panel',
              'transition-colors duration-150 ease-settle motion-reduce:transition-none',
              'outline-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2',
              'data-checked:border-strong data-disabled:cursor-not-allowed data-disabled:border-line',
            )}
          >
            <RadioIndicator className="size-2.5 rounded-full bg-strong data-disabled:bg-ink-quiet" />
          </Radio>
          {label}
        </label>
      ))}
    </UiSdkRadioGroup>
  )
}
