'use client'

import {
  Toast as UiSdkToast,
  toast as uiSdkToast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/react/toast'

import { StatusShape, type Status } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/signalbox'

export type ToastProps = {
  /** What was done: "Six invites sent". */
  title: string
  /** More, in a sentence. */
  text?: string
  /** Chooses the shape. `failed` is read out at once. */
  status?: Status
  /** One thing to do about it, such as Undo. The message then stays until a person closes it. */
  action?: { label: string; onPress: () => unknown }
}

/** Shows a message from anywhere in your code. Needs one `<Toasts />` on the page. */
export function toast({ title, text, status = 'done', action }: ToastProps) {
  return uiSdkToast({
    title,
    description: text,
    type: status === 'failed' ? 'error' : undefined,
    data: status,
    // Nobody should have to be quick to undo something.
    duration: action ? Infinity : 6000,
    action: action && { label: action.label, onAction: () => action.onPress() },
  })
}

export type ToastsProps = {
  /** Names the place where messages show, for a screen reader. F6 goes there. */
  label?: string
  /** Classes to add. */
  className?: string
}

/** The place where messages show. Put it once, near the root of your app. */
export function Toasts({ label = 'Messages', className }: ToastsProps) {
  return (
    <ToastRegion
      aria-label={label}
      side="bottom"
      align="end"
      expanded
      className={cn('fixed inset-x-4 top-auto bottom-4 m-0 w-auto max-w-sm sm:left-auto sm:w-full', className)}
      style={{ height: 'calc(var(--toast-stack-height) + (var(--toast-count) - 1) * 0.5rem)' }}
    >
      {({ title, data }) => (
        <UiSdkToast
          className={cn(
            'absolute inset-x-0 bottom-0 flex items-center gap-3.5 rounded-panel border border-line bg-panel p-2 ps-4 shadow-panel select-none',
            'font-text text-sm text-ink outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
            'transition-all duration-300 ease-settle motion-reduce:transition-none data-swiping:transition-none',
            'data-ending-style:opacity-0 data-starting-style:-bottom-4 data-starting-style:opacity-0',
          )}
          style={{
            translate:
              'var(--toast-swipe-x, 0px) calc(var(--toast-swipe-y, 0px) - var(--toast-offset) - var(--toast-index) * 0.5rem)',
          }}
        >
          <StatusShape status={(data as Status | undefined) ?? 'done'} />
          <span className="min-w-0 flex-1 py-1.5">
            <ToastTitle className="font-semibold" />
            <ToastDescription className="text-ink-quiet" />
          </span>
          <ToastAction
            render={(props, { error }) => <Button {...props}>{error ? 'Try again' : props.children}</Button>}
          />
          <ToastClose
            render={
              <Button aria-label={`Close message: ${title}`} className="size-11 shrink-0 px-0">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" className="stroke-current stroke-2" />
                </svg>
              </Button>
            }
          />
        </UiSdkToast>
      )}
    </ToastRegion>
  )
}
