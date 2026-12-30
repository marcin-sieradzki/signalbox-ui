import { useState } from 'react'

import { Badge, type Status } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table } from '@/components/ui/table'

const runs: { id: string; name: string; next: string; cost: string; status: Status; word: string }[] = [
  { id: 'trip', name: 'Team trip', next: 'Book hotel', cost: '€546', status: 'waiting', word: 'Needs you' },
  { id: 'report', name: 'Weekly report', next: 'Read sources', cost: '€2', status: 'running', word: 'Running' },
  { id: 'refund', name: 'Refund check', next: 'Pay refund', cost: '€80', status: 'planned', word: 'Planned' },
]

/** Numbers stand at the end, so that their digits line up. */
export function NumbersAtTheEnd() {
  return (
    <Table
      label="Runs this week"
      rows={runs}
      rowKey={(run) => run.id}
      columns={[
        { title: 'Run', cell: (run) => run.name },
        { title: 'Next stop', cell: (run) => run.next },
        { title: 'Status', cell: (run) => <Badge status={run.status}>{run.word}</Badge> },
        { title: 'Cost', cell: (run) => run.cost, align: 'end' },
      ]}
    />
  )
}

/** An agent doesn't see rows, only controls. The name of the button says which row it is for. */
export function AnActionInEachRow() {
  const [opened, setOpened] = useState<string>()
  return (
    <div className="w-full font-text text-sm">
      <Table
        label="Runs to open"
        rows={runs}
        rowKey={(run) => run.id}
        columns={[
          { title: 'Run', cell: (run) => run.name },
          { title: 'Next stop', cell: (run) => run.next },
          {
            title: 'Action',
            align: 'end',
            cell: (run) => (
              <Button aria-label={`Open ${run.name}`} onClick={() => setOpened(run.name)}>
                Open
              </Button>
            ),
          },
        ]}
      />
      <p role="status" className="mt-3 text-ink-quiet">
        {opened ? `Opened ${opened}` : 'Nothing opened yet'}
      </p>
    </div>
  )
}
