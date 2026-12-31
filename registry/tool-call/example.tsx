'use client'

import { useState } from 'react'

import { MessageList } from '@/components/ui/message-list'
import { Approval, type ApprovalPress } from '@/components/ui/approval'
import { Stack } from '@/components/ui/stack'
import { ToolCall } from '@/components/ui/tool-call'
import { Ring } from '@/components/ui/ring'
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
            steps: [{ id: 'harbour', name: 'Harbour Hotel', needsPerson: true }],
          },
          { id: 'garden', name: 'Garden Hotel', steps: [{ id: 'garden', name: 'Garden Hotel', needsPerson: true }] },
        ],
      },
      { id: 'invites', name: 'Send invites' },
    ],
  }),
  {
    by: 'agent',
    do: 'ask',
    step: 'harbour',
    question: 'Book Harbour Hotel for three nights?',
    note: '€546 each, free cancellation until 4 March',
    at: '10:42',
  },
).run

/** One Run in two places. Approve it, hold it or send it another way in the chat or in the ring, and both follow. */
export function OneRunTwoViews() {
  const [run, setRun] = useState(asking)
  const press = (what: ApprovalPress) => {
    const outcome = act(run, { ...what, at: '10:43' })
    setRun(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  return (
    <Stack gap={8} className="w-full">
      <Ring run={run}>
        <Approval run={run} align="center" onPress={press} />
      </Ring>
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
                step="harbour"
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
