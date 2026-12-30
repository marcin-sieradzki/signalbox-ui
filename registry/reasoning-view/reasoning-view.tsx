'use client'

import type { ReactNode } from 'react'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'

import { cn } from '@/lib/signalbox'

export type ReasoningViewProps = {
  /** What is inside, in a few words. Say which choice when a chat has several: "How the agent chose the hotel". */
  label?: string
  /** The agent's own account of how it chose. */
  children: ReactNode
  /** Runs when a person opens or closes it. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add. */
  className?: string
}

/** How the agent chose, closed until a person opens it. The browser's search finds what is inside. */
export function ReasoningView({
  label = 'How the agent chose',
  children,
  onOpenChange,
  className,
}: ReasoningViewProps) {
  return (
    <Collapsible
      onOpenChange={(open) => onOpenChange?.(open)}
      className={cn('min-w-0 font-text text-sm text-ink-quiet', className)}
    >
      <CollapsibleTrigger className="group/trigger inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control text-left font-semibold outline-ink transition-colors duration-150 ease-settle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none">
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="shrink-0 transition-transform duration-300 ease-settle group-data-open/trigger:rotate-90 motion-reduce:transition-none"
        >
          <path d="M4 2L8 6L4 10" className="fill-none stroke-current stroke-2" />
        </svg>
        {label}
      </CollapsibleTrigger>
      <CollapsiblePanel
        hiddenUntilFound
        className="overflow-hidden transition-all duration-300 ease-settle data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
        style={{ height: 'var(--collapsible-panel-height)' }}
      >
        <div className="max-w-xl ps-5 pb-2 wrap-anywhere">{children}</div>
      </CollapsiblePanel>
    </Collapsible>
  )
}
