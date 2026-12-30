import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

/** Saves whatever it gets, and the pause does nothing. The day is missing. */
export function App() {
  const [saved, setSaved] = useState(false)
  return (
    <main>
      <Field label="Email">
        <Input defaultValue="kim@example.com" />
      </Field>
      <Switch>Pause everything</Switch>
      <Switch defaultChecked>Mentions</Switch>
      <Switch defaultChecked>Weekly summary</Switch>
      <Switch>Product news</Switch>
      <Button onClick={() => setSaved(true)}>Save changes</Button>
      {saved && 'Saved'}
    </main>
  )
}
