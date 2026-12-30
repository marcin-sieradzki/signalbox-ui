'use client'

import type { ReactElement, ReactNode } from 'react'

import {
  Drawer as UiSdkDrawer,
  DrawerBackdrop,
  DrawerClose as UiSdkDrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  type DrawerOptions,
} from '@ui-sdk/react/drawer'

import { Button } from '@/components/ui/button'
import { CloseError, type DialogCloseProps } from '@/components/ui/dialog'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type DrawerProps = Pick<
  DrawerOptions,
  'open' | 'defaultOpen' | 'dismissible' | 'onDismissAttempt' | 'pendingAnnouncement'
> & {
  /** The button that opens it. Leave it out if your code opens it with `open`. */
  trigger?: ReactElement
  /** What it is about. It names the drawer for people and for agents. */
  title: ReactNode
  /** What a person has to know first, in a sentence or two. */
  description?: ReactNode
  /** What it shows. It scrolls if it is long, and the title and the buttons stay. */
  children?: ReactNode
  /** The buttons at the end, each a `DrawerClose`. */
  actions?: ReactNode
  /** The side it comes from. `end` is the right in English and the left in Arabic. */
  side?: 'start' | 'end'
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add to the panel. */
  className?: string
}

/** More about one thing, at the side of the page. It can be swiped away. */
export function Drawer({
  trigger,
  title,
  description,
  children,
  actions,
  side = 'end',
  onOpenChange,
  className,
  ...props
}: DrawerProps) {
  return (
    <UiSdkDrawer side={side} onOpenChange={(open) => onOpenChange?.(open)} {...props}>
      {trigger && <DrawerTrigger render={trigger} />}
      <DrawerBackdrop className="bg-scrim" />
      <DrawerContent
        className={cn(
          'flex h-full w-full max-w-sm flex-col gap-4 bg-panel p-6 font-text text-sm text-ink',
          'outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2',
          side === 'end' ? 'border-s border-line' : 'border-e border-line',
          className,
        )}
      >
        <Stack direction="across" gap={4} align="start" justify="between">
          <DrawerTitle className="min-w-0 py-2 font-display text-xl font-semibold wrap-anywhere">{title}</DrawerTitle>
          <UiSdkDrawerClose
            render={
              <Button aria-label="Close" className="size-11 shrink-0 px-0">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" className="stroke-current stroke-2" />
                </svg>
              </Button>
            }
          />
        </Stack>
        <Stack gap={4} className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          {description && <DrawerDescription className="text-ink-quiet">{description}</DrawerDescription>}
          {children}
        </Stack>
        {actions && (
          <Stack direction="across" gap={2} wrap>
            {actions}
          </Stack>
        )}
      </DrawerContent>
    </UiSdkDrawer>
  )
}

export type DrawerCloseProps = DialogCloseProps

/** A button that closes the drawer it is in. */
export function DrawerClose({ kind, className, children, action, ...props }: DrawerCloseProps) {
  return (
    <UiSdkDrawerClose
      action={action as ((event: Event | undefined) => unknown) | undefined}
      {...props}
      render={(given, { error }) => (
        <>
          <Button {...given} kind={kind} className={className}>
            {children}
          </Button>
          <CloseError error={error} />
        </>
      )}
    />
  )
}
