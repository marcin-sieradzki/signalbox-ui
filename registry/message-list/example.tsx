'use client'

import { useEffect, useRef, useState } from 'react'

import { Composer } from '@/components/ui/composer'
import { MessageList, type Message } from '@/components/ui/message-list'
import { Stack } from '@/components/ui/stack'

/** A whole chat. The replies are written here in the example, so no agent is needed to try it. */
export function ATeamTrip() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', from: 'person', content: 'Book the team trip for 9 to 12 March.' },
    { id: '2', from: 'agent', content: 'Six people, three nights. I found three hotels with enough free rooms.' },
    { id: '3', from: 'person', content: 'Pick the one closest to the harbour.' },
    { id: '4', from: 'agent', content: 'That is Harbour Hotel, at €546 each. I will ask you before I pay.' },
  ])
  const [replying, setReplying] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const stop = () => {
    clearInterval(timer.current)
    setReplying(false)
  }
  useEffect(() => () => clearInterval(timer.current), [])

  const send = (content: string) => {
    const id = String(messages.length + 1)
    const words = 'This is a written reply. A real agent would answer you here, one word after the other.'.split(' ')
    let said = 0
    setMessages((before) => [...before, { id, from: 'person', content }])
    setReplying(true)
    timer.current = setInterval(() => {
      said += 1
      const reply: Message = { id: `${id}-reply`, from: 'agent', content: words.slice(0, said).join(' ') }
      setMessages((before) => [...before.filter((message) => message.id !== reply.id), reply])
      if (said === words.length) stop()
    }, 90)
  }

  return (
    <Stack gap={2} className="w-full max-w-xl">
      <MessageList label="Chat about Team trip" messages={messages} replying={replying} className="h-56" />
      <Composer onSend={send} replying={replying} onStop={stop} />
    </Stack>
  )
}
