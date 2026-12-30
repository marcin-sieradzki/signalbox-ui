'use client'

import type { ReactNode } from 'react'

import { Tabs as UiSdkTabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'

import { cn } from '@/lib/signalbox'

const row = 'relative flex w-full rounded-control bg-well p-1 font-text text-sm font-semibold text-ink'
const item = 'flex min-h-9 min-w-0 flex-1 items-center justify-center rounded-control px-3 whitespace-nowrap'

export type TabsProps = {
  /** Names the row of tabs, for people and for agents. */
  label: string
  /** The tabs, in order, each with what it shows. */
  tabs: { value: string; label: ReactNode; content: ReactNode; disabled?: boolean }[]
  /** The open tab, if your code keeps it. */
  value?: string
  /** The tab that is open first. Starts as the first one. */
  defaultValue?: string
  /** Runs when a person or an agent opens another tab. */
  onValueChange?: (value: string) => void
  /** Classes to add. */
  className?: string
}

/** Parts of one page that take turns in the same place. */
export function Tabs({ label, tabs, defaultValue = tabs[0]?.value, onValueChange, className, ...props }: TabsProps) {
  return (
    <UiSdkTabs
      defaultValue={defaultValue}
      onValueChange={(value: string | null) => value !== null && onValueChange?.(value)}
      className={cn('min-w-0 font-text text-sm text-ink', className)}
      {...props}
    >
      <TabsList aria-label={label} className={row}>
        {tabs.map(({ value, label, disabled }) => (
          <TabsTab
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
          </TabsTab>
        ))}
        {/* The names once more, in the colours of the open tab, and cut to its shape. Only the cut moves. */}
        <TabsIndicator
          className="pointer-events-none absolute inset-0 bg-strong text-on-strong transition-all duration-300 ease-settle not-data-visible:hidden motion-reduce:transition-none"
          style={{
            clipPath:
              'inset(var(--active-tab-top) var(--active-tab-right) var(--active-tab-bottom) var(--active-tab-left) round var(--radius-control))',
          }}
        >
          <span aria-hidden="true" className="flex size-full p-1">
            {tabs.map(({ value, label }) => (
              <span key={value} className={item}>
                {label}
              </span>
            ))}
          </span>
        </TabsIndicator>
      </TabsList>
      {tabs.map(({ value, content }) => (
        <TabsPanel
          key={value}
          value={value}
          className="pt-4 outline-ink focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {content}
        </TabsPanel>
      ))}
    </UiSdkTabs>
  )
}
