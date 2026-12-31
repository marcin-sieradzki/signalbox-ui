'use client'

import type { ComponentProps } from 'react'

import { Input as UiSdkInput } from '@ui-sdk/react/input'

import { cn } from '@/lib/signalbox'

export type InputProps = Omit<ComponentProps<typeof UiSdkInput>, 'className' | 'style' | 'render'> & {
  /** Classes to add. */
  className?: string
}

/** One line of text. Put it in a Field, which names it. */
export function Input({ className, ...props }: InputProps) {
  return (
    <UiSdkInput
      className={cn(
        'min-h-11 w-full min-w-0 rounded-control border border-control bg-panel px-4 font-text text-sm font-medium text-ink',
        'placeholder:text-ink-quiet hover:border-ink',
        'transition-colors duration-150 ease-settle motion-reduce:transition-none',
        'outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        'data-invalid:border-alert',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink-quiet',
        className,
      )}
      {...props}
    />
  )
}
