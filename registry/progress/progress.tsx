'use client'

import type { ReactNode } from 'react'

import {
  Progress as UiSdkProgress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  type ProgressOptions,
} from '@ui-sdk/react/progress'

import { cn } from '@/lib/signalbox'

export type ProgressProps = Pick<ProgressOptions, 'max' | 'format'> & {
  /** What is being done: "Sending invites". */
  children: ReactNode
  /** How far it is, from 0 to `max`. `null` while nobody knows. */
  value: number | null
  /** Classes to add. */
  className?: string
}

/** How far work has come, when it can be counted. */
export function Progress({ children, value, className, ...props }: ProgressProps) {
  return (
    <UiSdkProgress value={value} className={cn('w-full font-text text-sm text-ink', className)} {...props}>
      <span className="mb-3 flex justify-between gap-4">
        <ProgressLabel className="font-semibold">{children}</ProgressLabel>
        {value !== null && <ProgressValue className="font-code font-semibold" />}
      </span>
      <ProgressTrack className="block h-1.5 overflow-hidden rounded-full bg-rail">
        <ProgressIndicator
          className={cn(
            'block h-full rounded-full bg-strong transition-all duration-300 ease-settle motion-reduce:transition-none',
            'data-indeterminate:w-1/3 data-indeterminate:animate-sweep',
            'motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:bg-control',
          )}
        />
      </ProgressTrack>
    </UiSdkProgress>
  )
}
