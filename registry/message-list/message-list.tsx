'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@ui-sdk/react/scroll-area'

import { StatusShape } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

export type Message = {
  /** Stays the same while the message grows. */
  id: string
  from: 'person' | 'agent'
  /** Text, or components such as a Reasoning View with text under it. */
  content: ReactNode
  /** Who wrote it, for a screen reader. "You" or "Agent" without it. */
  name?: string
}

export type MessageListProps = {
  /** Names the chat, for a screen reader: "Chat about Team trip". */
  label: string
  /** The messages, oldest first. */
  messages: Message[]
  /** Set it from when a message is sent until its reply is whole. The reply is then read out once, not word by word. */
  replying?: boolean
  /** Classes to add. Set the height here, or the list fills the box it is in. */
  className?: string
}

/** A chat's messages. It follows new ones, unless the person has scrolled up to read. */
export function MessageList({ label, messages, replying = false, className }: MessageListProps) {
  const [controller] = useState(createScrollAreaController)
  const [first] = useState(() => new Set(messages.map(({ id }) => id)))
  const ownMessage = messages.findLast(({ from }) => from === 'person')?.id
  const seenOwn = useRef(ownMessage)

  // Someone who sends a message wants to see it, wherever they were reading.
  useEffect(() => {
    if (seenOwn.current === ownMessage) return
    seenOwn.current = ownMessage
    controller.scrollToEnd({ behavior: 'smooth' })
  }, [controller, ownMessage])

  return (
    <ScrollArea
      stickToEnd
      controller={controller}
      className={cn('flex h-full min-h-0 min-w-0 flex-col font-text text-base text-ink', className)}
    >
      <ScrollAreaViewport
        role="log"
        aria-label={label}
        aria-busy={replying}
        className="min-h-0 w-full flex-1 rounded-control outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <ScrollAreaContent className="p-4">
          <Stack render={<ol />} gap={4}>
            {messages.map(({ id, from, content, name }) => (
              <li
                key={id}
                className={cn(
                  'max-w-full wrap-anywhere',
                  typeof content === 'string' && 'whitespace-pre-line',
                  from === 'person'
                    ? 'ms-12 self-end rounded-control bg-strong px-4 py-2.5 text-on-strong'
                    : 'self-start sm:me-12',
                  !first.has(id) &&
                    'transition-all duration-300 ease-settle motion-reduce:transition-none starting:translate-y-2 starting:opacity-0',
                )}
              >
                <span className="sr-only">{name ?? (from === 'person' ? 'You' : 'Agent')}: </span>
                {content}
              </li>
            ))}
          </Stack>
          {replying && (
            <p className="flex items-center gap-2 pt-4 text-sm text-ink-quiet">
              <StatusShape status="running" />
              Replying
            </p>
          )}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="w-2 p-0.5 opacity-0 transition-opacity duration-150 ease-settle data-visible:opacity-100 motion-reduce:transition-none">
        <ScrollAreaThumb className="w-full rounded-control bg-control" />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollToEnd
        render={
          <Button className="absolute inset-x-0 bottom-3 mx-auto w-fit bg-raised opacity-0 shadow-panel transition-all data-visible:opacity-100">
            To the newest
          </Button>
        }
      />
    </ScrollArea>
  )
}
