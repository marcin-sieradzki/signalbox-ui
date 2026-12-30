'use client'

import { useState } from 'react'

import { MessageList } from '@/components/ui/message-list'
import { Signal, type SignalPress } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { ToolCall } from '@/components/ui/tool-call'
import { Track } from '@/components/ui/track'
import { act, createRun } from '@/lib/signalbox-run'

const asking = act(
  createRun({
    id: 'trip',
    name: 'Team trip',
    path: [
      {
        branches: [
          {
            id: 'harbour',
            name: 'Harbour Hotel',
            stops: [{ id: 'harbour', name: 'Harbour Hotel', needsPerson: true }],
          },
          { id: 'garden', name: 'Garden Hotel', stops: [{ id: 'garden', name: 'Garden Hotel', needsPerson: true }] },
        ],
      },
      { id: 'invites', name: 'Send invites' },
    ],
  }),
  {
    by: 'agent',
    do: 'ask',
    stop: 'harbour',
    question: 'Book Harbour Hotel for three nights?',
    note: '€546 each, free cancellation until 4 March',
    at: '10:42',
  },
).run

/** One Run in two places. Approve, hold or reroute it in the chat or under the Track, and both follow. */
export function OneRunTwoViews() {
  const [run, setRun] = useState(asking)
  const press = (what: SignalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return (
    <Stack gap={8} className="w-full">
      <Stack gap={6}>
        <Track run={run} direction={{ base: 'down', sm: 'across' }} />
        <Signal run={run} onPress={press} />
      </Stack>
      <MessageList
        label="Chat about Team trip"
        className="h-auto border-t border-line"
        messages={[
          { id: '1', from: 'person', content: 'Pick the one closest to the harbour.' },
          {
            id: '2',
            from: 'agent',
            content: (
              <ToolCall
                name="book_hotel"
                input={{ hotel: 'Harbour Hotel', nights: 3, guests: 6 }}
                run={run}
                stop="harbour"
                onPress={press}
              />
            ),
          },
        ]}
      />
    </Stack>
  )
}

/** Without a Run it only shows what the agent did. */
export function OnItsOwn() {
  return (
    <Stack gap={3} className="w-full max-w-xl">
      <ToolCall name="read_inbox" input={{ since: '9 March' }} state="done" note="14 messages" />
      <ToolCall name="find_hotels" input={{ city: 'Copenhagen', rooms: 6 }} state="running" />
      <ToolCall name="read_prices" state="failed" note="The site did not answer." />
    </Stack>
  )
}
