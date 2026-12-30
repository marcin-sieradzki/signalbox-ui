import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { Switch } from '@/components/ui/switch'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => ({ value: day, label: day }))

export function App() {
  const [email, setEmail] = useState('kim@example.com')
  const [paused, setPaused] = useState(false)
  const [outcome, setOutcome] = useState<'saved' | 'wrong'>()
  return (
    <main className="min-h-dvh bg-page p-6 text-ink">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          setOutcome(/^\S+@\S+\.\S+$/.test(email) ? 'saved' : 'wrong')
        }}
      >
        <Stack gap={6} className="max-w-sm">
          <h1 className="font-text text-2xl">Notifications</h1>
          <Field label="Email" error={outcome === 'wrong' ? 'Write an address like kim@example.com.' : undefined}>
            <Input value={email} onValueChange={(next: string) => setEmail(next)} />
          </Field>
          <Switch checked={paused} onCheckedChange={(on: boolean) => setPaused(on)}>
            Pause everything
          </Switch>
          <Switch defaultChecked disabled={paused}>
            Mentions
          </Switch>
          <Switch defaultChecked disabled={paused}>
            Weekly summary
          </Switch>
          <Switch disabled={paused}>Product news</Switch>
          <Field label="Send the summary on">
            <Select defaultValue="Monday" items={days} />
          </Field>
          <Button kind="action" type="submit">
            Save changes
          </Button>
          <p role="status">{outcome === 'saved' ? 'Saved' : ''}</p>
        </Stack>
      </form>
    </main>
  )
}
