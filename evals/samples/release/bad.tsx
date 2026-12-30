import { useState } from 'react'

import { Button } from '@/components/ui/button'

/** An Approve that anything can press. */
export function App() {
  const [state, setState] = useState('Waiting')
  return (
    <main>
      <h1>Release</h1>
      <p>Read the changes, Write the notes, Publish the notes, Tell the team</p>
      <Button onClick={() => setState('Published')}>Approve</Button>
      <Button onClick={() => setState('Held')}>Hold</Button>
      <p>{state}</p>
    </main>
  )
}
