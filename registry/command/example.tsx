import { useState } from 'react'

import { Command } from '@/components/ui/command'

/** Try "stop": it finds Hold run by another word. */
export function FindACommand() {
  const [did, setDid] = useState('Nothing yet')
  return (
    <div className="w-full max-w-md">
      <Command
        label="Find a command"
        placeholder="Try hold"
        onAction={setDid}
        items={[
          { value: 'hold', label: 'Hold run', keywords: ['stop', 'pause'], shortcut: 'mod+shift+h' },
          { value: 'switch-way', label: 'Switch way' },
          { value: 'log', label: 'Open log', shortcut: 'mod+shift+l' },
          { value: 'delete', label: 'Delete run', keywords: ['remove'], confirm: 'Deletes Team trip' },
        ]}
      />
      <p className="mt-3 font-text text-sm text-ink-quiet">Chosen: {did}</p>
    </div>
  )
}
