'use client'

import type { ReactElement, ReactNode } from 'react'

import { Button as UiSdkButton, type ButtonProps as UiSdkButtonProps } from '@ui-sdk/react/button'

import { cn } from '@/lib/signalbox'

const kinds = {
  action: 'border-action-edge bg-action text-on-action hover:bg-action-hover',
  strong: 'border-strong bg-strong text-on-strong hover:border-strong-hover hover:bg-strong-hover',
  line: 'border-control bg-transparent text-ink hover:border-ink hover:bg-well',
}

export type ButtonProps = Omit<UiSdkButtonProps, 'className' | 'children' | 'render' | 'style'> & {
  /**
   * How much the button stands out. `action` is the one thing a person should do on a screen,
   * `strong` is the main step inside a smaller part, and `line` is everything else.
   */
  kind?: 'action' | 'strong' | 'line'
  /** Classes to add. One that sets the same thing as ours replaces it. */
  className?: string
  /** What the button does, in a word or two. Agents find it by this name. */
  children: ReactNode
  /** The element to render instead of a `<button>`, such as a link: `<a href="/trips" />`. */
  render?: ReactElement
}

/** Runs an action. Return a Promise from `onClick` and it shows that it is working until the Promise settles. */
export function Button({ kind = 'line', className, children, ...props }: ButtonProps) {
  return (
    <UiSdkButton
      className={cn(
        'group/button relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border px-4',
        'font-text text-sm font-semibold whitespace-nowrap select-none',
        'transition-colors duration-150 ease-settle motion-reduce:transition-none',
        'outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        kinds[kind],
        'data-pending:cursor-progress',
        'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-transparent data-disabled:text-ink-quiet',
        className,
      )}
      {...props}
    >
      {/* The label keeps its place while the button works, so nothing around it moves. */}
      <span className="inline-flex items-center gap-2 group-data-pending/button:opacity-0">{children}</span>
      <span
        aria-hidden="true"
        className="absolute hidden size-4 animate-spin rounded-full border-2 border-current border-t-transparent group-data-pending/button:block motion-reduce:animate-none"
      />
    </UiSdkButton>
  )
}
