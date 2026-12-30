'use client'

import { useRef, type ReactElement, type ReactNode } from 'react'

import {
  AlertDialog as UiSdkAlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  type AlertDialogOptions,
} from '@ui-sdk/react/alert-dialog'

import { Button } from '@/components/ui/button'
import { CloseError, dialogLook } from '@/components/ui/dialog'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type AlertDialogProps = Pick<AlertDialogOptions, 'open' | 'defaultOpen' | 'pendingAnnouncement'> & {
  /** The button that opens it. Leave it out if your code opens it with `open`. */
  trigger?: ReactElement
  /** The question, as one that can be answered alone: "Delete Team trip?" An agent that is refused hears it too. */
  title: string
  /** What happens then, and what can't be undone. */
  description: ReactNode
  /** What the confirming button says: the same verb as the question. */
  confirm: string
  /** What the other button says. */
  cancel?: string
  /**
   * Runs when a person confirms. Return a Promise and the dialog waits for it. Throw an Error and it stays open
   * and shows the message.
   */
  onConfirm: () => unknown
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add to the panel. */
  className?: string
}

/**
 * Asks a person before something that can't be undone. A press beside it doesn't close it, focus starts on the
 * button that does nothing, and an agent can't confirm.
 */
export function AlertDialog({
  trigger,
  title,
  description,
  confirm,
  cancel = 'Cancel',
  onConfirm,
  onOpenChange,
  className,
  ...props
}: AlertDialogProps) {
  const safe = useRef<HTMLButtonElement>(null)
  return (
    <UiSdkAlertDialog onOpenChange={(open) => onOpenChange?.(open)} {...props}>
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogBackdrop className={dialogLook.backdrop} />
      <AlertDialogContent
        initialFocus={() => safe.current}
        className={cn(dialogLook.panel, className)}
        style={dialogLook.height}
      >
        <Stack gap={4}>
          <Stack gap={1}>
            <AlertDialogTitle className={dialogLook.title}>{title}</AlertDialogTitle>
            <AlertDialogDescription className="text-ink-quiet">{description}</AlertDialogDescription>
          </Stack>
          <Stack direction="across" gap={2} wrap>
            <AlertDialogClose
              value="confirm"
              action={() => onConfirm()}
              render={(given, { error }) => (
                <>
                  {/* Refused to an agent, unless the app asks the person (ADR 0004). */}
                  <Button {...given} kind="action" data-agent-confirm={`Answers "${confirm}" to: ${title}`}>
                    {confirm}
                  </Button>
                  <CloseError error={error} />
                </>
              )}
            />
            <AlertDialogClose ref={safe} render={<Button>{cancel}</Button>} />
          </Stack>
        </Stack>
      </AlertDialogContent>
    </UiSdkAlertDialog>
  )
}
