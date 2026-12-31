'use client'

import type { ComponentProps } from 'react'

import { Textarea as UiSdkTextarea } from '@ui-sdk/react/textarea'

import { cn } from '@/lib/signalbox'

export type TextareaProps = Omit<ComponentProps<typeof UiSdkTextarea>, 'className' | 'style' | 'render'> & {
  /** Classes to add. */
  className?: string
}

/** Several lines of text, in a box that grows with them. Put it in a Field, which names it. */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <UiSdkTextarea
      autoResize
      className={cn(
        'min-h-24 resize-y py-2.5 w-full min-w-0 rounded-control border border-control bg-panel px-4 font-text text-sm font-medium text-ink',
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
