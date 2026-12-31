import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'

/** Each key works while the menu is closed too. An agent has to ask before it presses "Delete run". */
export function RunActions() {
  const [did, setDid] = useState('Nothing yet')
  return (
    <>
      <Menu
        trigger={<Button>Run actions</Button>}
        onAction={setDid}
        items={[
          { value: 'hold', label: 'Hold run', shortcut: 'mod+shift+h' },
          { value: 'log', label: 'Open log', shortcut: 'mod+shift+l' },
          { value: 'switch-way', label: 'Switch way', disabled: true },
          { label: 'For everyone', items: [{ value: 'delete', label: 'Delete run', confirm: 'Deletes Team trip' }] },
        ]}
      />
      <p className="font-text text-sm text-ink-quiet">Chosen: {did}</p>
    </>
  )
}
