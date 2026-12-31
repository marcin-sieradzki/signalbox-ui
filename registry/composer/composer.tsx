'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

import { Textarea as UiSdkTextarea } from '@ui-sdk/react/textarea'

import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type ComposerProps = {
  /** Names the box, for a screen reader and for agents. It also shows while the box is empty. */
  label?: string
  /**
   * Gets the message, without the space around it. The box empties at once. If your Promise fails, the
   * message comes back with the reason under it.
   */
  onSend: (message: string) => unknown
  /** Set it while a reply is on its way. Stop then takes the place of Send, and the next message can be written. */
  replying?: boolean
  /** Stops the reply. Needed whenever you set `replying`. */
  onStop?: () => unknown
  /** The text that is there first. */
  defaultValue?: string
  /** Switches it off. Say why beside it. */
  disabled?: boolean
  /** Classes to add. */
  className?: string
}

/** Where a person writes to an agent. Enter sends, and Shift and Enter adds a line. */
export function Composer({
  label = 'Message the agent',
  onSend,
  replying = false,
  onStop,
  defaultValue = '',
  disabled = false,
  className,
}: ComposerProps) {
  const [draft, setDraft] = useState(defaultValue)
  const [error, setError] = useState<string>()
  const box = useRef<HTMLTextAreaElement>(null)
  const message = draft.trim()

  const send = async () => {
    if (!message || replying || disabled) return
    setDraft('')
    setError(undefined)
    // The button that was pressed is about to change, so the focus goes where the next message is written.
    box.current?.focus()
    try {
      await onSend(message)
    } catch (reason) {
      // Whatever was written since stays, under the message that didn't go.
      setDraft((since) => (since.trim() ? `${message}\n${since}` : message))
      setError((reason instanceof Error && reason.message) || 'That was not sent. Try again.')
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // While someone picks a character in Japanese or Chinese, Enter belongs to that.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    void send()
  }

  return (
    <div className={cn('w-full min-w-0 font-text text-ink', className)}>
      <Stack
        direction="across"
        gap={2}
        align="end"
        className={cn(
          'rounded-panel border border-control bg-panel p-1.5',
          'transition-colors duration-150 ease-settle hover:border-ink motion-reduce:transition-none',
          'outline-ink has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2',
          error && 'border-alert',
          disabled && 'border-line bg-transparent hover:border-line',
        )}
      >
        <UiSdkTextarea
          ref={box}
          autoResize
          rows={1}
          aria-label={label}
          placeholder={label}
          value={draft}
          onValueChange={(value) => setDraft(value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          className="max-h-48 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-base outline-none placeholder:text-ink-quiet disabled:cursor-not-allowed disabled:text-ink-quiet"
        />
        {replying ? (
          <Button
            key="stop"
            onClick={() => {
              box.current?.focus()
              return onStop?.()
            }}
          >
            Stop
          </Button>
        ) : (
          <Button key="send" kind="strong" disabled={!message || disabled} onClick={() => void send()}>
            Send
          </Button>
        )}
      </Stack>
      <p role="alert" className={cn(error ? 'pt-2 text-sm font-medium text-alert' : 'sr-only')}>
        {error}
      </p>
    </div>
  )
}
