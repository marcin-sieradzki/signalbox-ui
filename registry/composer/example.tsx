'use client'

import { useState } from 'react'

import { Composer } from '@/components/ui/composer'
import { Stack } from '@/components/ui/stack'

/** Send something, and Stop takes the place of Send until the reply is there. */
export function WriteAndStop() {
  const [sent, setSent] = useState<string>()
  const [replying, setReplying] = useState(false)
  return (
    <Stack gap={3} className="w-full max-w-xl">
      <Composer
        onSend={(message) => {
          setSent(message)
          setReplying(true)
        }}
        replying={replying}
        onStop={() => setReplying(false)}
      />
      <p className="font-text text-sm wrap-anywhere text-ink-quiet">{sent ? `Sent: ${sent}` : 'Nothing sent yet'}</p>
    </Stack>
  )
}
