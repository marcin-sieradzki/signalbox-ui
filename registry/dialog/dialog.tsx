'use client'

import type { MouseEvent, ReactElement, ReactNode } from 'react'

import {
  Dialog as UiSdkDialog,
  DialogBackdrop,
  DialogClose as UiSdkDialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  type DialogOptions,
} from '@ui-sdk/react/dialog'

import { Button, type ButtonProps } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

/** What Dialog and Alert Dialog share. */
export const dialogLook = {
  backdrop: cn(
    'fixed inset-0 bg-scrim transition-opacity duration-200 ease-settle motion-reduce:transition-none',
    'data-ending-style:opacity-0 data-starting-style:opacity-0',
  ),
  panel: cn(
    'fixed inset-4 m-auto h-fit w-auto max-w-md overflow-y-auto rounded-panel border border-line bg-panel p-6 shadow-panel',
    'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
    'transition-all duration-300 ease-settle motion-reduce:transition-none',
    'data-starting-style:translate-y-4 data-starting-style:opacity-0',
    'data-ending-style:translate-y-2 data-ending-style:opacity-0 data-ending-style:duration-150',
  ),
  title: 'font-display text-xl font-semibold wrap-anywhere',
  /** Leaves room for the keyboard of a phone. */
  height: { maxHeight: 'calc(var(--visual-viewport-height, 100dvh) - 2rem)' },
}

export type DialogProps = Pick<
  DialogOptions,
  'open' | 'defaultOpen' | 'dismissible' | 'onDismissAttempt' | 'pendingAnnouncement'
> & {
  /** The button that opens it. Leave it out if your code opens it with `open`. */
  trigger?: ReactElement
  /** What it is about, or what it asks. It names the dialog for people and for agents. */
  title: ReactNode
  /** What a person has to know first, in a sentence or two. */
  description?: ReactNode
  /** What goes between the text and the buttons, such as a form. */
  children?: ReactNode
  /** The buttons at the end, each a `DialogClose`. There is always one that leaves without doing anything. */
  actions: ReactNode
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add to the panel. */
  className?: string
}

/** A short task over the page. The page waits, and focus stays inside until it is closed. */
export function Dialog({
  trigger,
  title,
  description,
  children,
  actions,
  onOpenChange,
  className,
  ...props
}: DialogProps) {
  return (
    <UiSdkDialog onOpenChange={(open) => onOpenChange?.(open)} {...props}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogBackdrop className={dialogLook.backdrop} />
      <DialogContent className={cn(dialogLook.panel, className)} style={dialogLook.height}>
        <Stack gap={4}>
          <Stack gap={1}>
            <DialogTitle className={dialogLook.title}>{title}</DialogTitle>
            {description && <DialogDescription className="text-ink-quiet">{description}</DialogDescription>}
          </Stack>
          {children}
          <Stack direction="across" gap={2} wrap>
            {actions}
          </Stack>
        </Stack>
      </DialogContent>
    </UiSdkDialog>
  )
}

export type DialogCloseProps = Pick<ButtonProps, 'kind' | 'className' | 'children' | 'aria-label'> & {
  /**
   * Runs before it closes. Return a Promise and the dialog waits for it, with the button showing that it works.
   * Throw an Error and the dialog stays open and shows its message.
   */
  action?: (event: MouseEvent | undefined) => unknown
}

/** A button that closes the dialog it is in. */
export function DialogClose({ kind, className, children, action, ...props }: DialogCloseProps) {
  return (
    <UiSdkDialogClose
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

/** Why the work behind a closing button failed. It takes a line of its own, under the buttons. */
export function CloseError({ error }: { error: unknown }) {
  return (
    <p role="alert" className={cn(error ? 'order-last w-full text-stop' : 'sr-only')}>
      {error ? (error instanceof Error && error.message) || 'That did not work. Try again.' : null}
    </p>
  )
}
