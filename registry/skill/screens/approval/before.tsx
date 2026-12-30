import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'

const steps = ['Read the order', 'Check the reason', 'Pay the refund']

export function Refund() {
  const [done, setDone] = useState(2)
  return (
    <Stack render={<main />} gap={6} className="bg-page p-6 font-text text-ink">
      <h1 className="text-2xl">Refund agent</h1>
      <Stack direction="across" gap={4}>
        {steps.map((step, index) => (
          <Stack key={step} direction="across" align="center" gap={2}>
            <span className={index < done ? 'size-3 rounded-full bg-done' : 'size-3 rounded-full bg-waiting'} />
            {step}
          </Stack>
        ))}
      </Stack>
      <p>The agent needs your approval to continue.</p>
      <Stack direction="across" gap={3}>
        <Button kind="action" onClick={() => setDone(3)}>
          OK
        </Button>
        <Button kind="action">Details</Button>
      </Stack>
    </Stack>
  )
}
