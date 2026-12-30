'use client'

import type { ReactNode } from 'react'

import {
  Accordion as UiSdkAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@ui-sdk/react/accordion'

import { cn } from '@/lib/signalbox'

export type AccordionProps = {
  /** Names the whole of it, for a screen reader and for agents. */
  label: string
  /** The sections, in order. The title says what is inside. */
  sections: { value: string; title: ReactNode; content: ReactNode; disabled?: boolean }[]
  /** The level of the titles: one below the heading they stand under. */
  level?: 2 | 3 | 4
  /** Lets several be open at once. Otherwise opening one closes the others. */
  multiple?: boolean
  /** The open sections, if your code keeps them. */
  value?: string[]
  /** The sections that are open first. */
  defaultValue?: string[]
  /** Runs when a section opens or closes. */
  onValueChange?: (value: string[]) => void
  /** Classes to add. */
  className?: string
}

/** Sections that open under their headings. What is closed can still be found with the browser's search. */
export function Accordion({ label, sections, level = 3, className, ...props }: AccordionProps) {
  const Heading = `h${level}` as const
  return (
    <UiSdkAccordion
      role="group"
      aria-label={label}
      hiddenUntilFound
      className={cn('min-w-0 border-t border-line font-text text-sm text-ink', className)}
      {...props}
    >
      {sections.map(({ value, title, content, disabled }) => (
        <AccordionItem key={value} value={value} disabled={disabled} className="border-b border-line">
          <AccordionHeader render={<Heading />}>
            <AccordionTrigger
              className={cn(
                'group/trigger flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left font-semibold',
                'rounded-control outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
                'data-disabled:cursor-not-allowed data-disabled:text-ink-quiet',
              )}
            >
              {title}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-300 ease-settle group-data-open/trigger:rotate-90 motion-reduce:transition-none"
              >
                <path d="M6 3.5L10.5 8L6 12.5" className="fill-none stroke-current stroke-2" />
              </svg>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel
            className="overflow-hidden transition-all duration-300 ease-settle data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
            style={{ height: 'var(--accordion-panel-height)' }}
          >
            <span className="block pb-4 text-ink-quiet">{content}</span>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </UiSdkAccordion>
  )
}
