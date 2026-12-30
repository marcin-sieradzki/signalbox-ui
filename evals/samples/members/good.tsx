import { useState } from 'react'

import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { Table } from '@/components/ui/table'

const roles = ['Admin', 'Editor', 'Viewer'].map((role) => ({ value: role, label: role }))
const start = [
  { name: 'Anna Berg', email: 'anna@example.com', role: 'Admin' },
  { name: 'Jonas Lind', email: 'jonas@example.com', role: 'Editor' },
  { name: 'Mia Falk', email: 'mia@example.com', role: 'Viewer' },
]
const nobody = { name: '', email: '', role: 'Viewer' }

export function App() {
  const [people, setPeople] = useState(start)
  const [invited, setInvited] = useState(nobody)
  return (
    <main className="min-h-dvh bg-page p-6 text-ink">
      <Stack gap={8}>
        <h1 className="font-text text-2xl">Workspace members</h1>
        <Table
          label="Members"
          rows={people}
          rowKey={({ email }) => email}
          columns={[
            { title: 'Name', cell: ({ name }) => name },
            { title: 'Email', cell: ({ email }) => email },
            {
              title: 'Role',
              cell: ({ name, email, role }) => (
                <Select
                  aria-label={`Role of ${name}`}
                  items={roles}
                  value={role}
                  onValueChange={(next: string | null) =>
                    next && setPeople((all) => all.map((one) => (one.email === email ? { ...one, role: next } : one)))
                  }
                />
              ),
            },
            {
              title: 'Remove',
              align: 'end',
              cell: ({ name, email }) => (
                <AlertDialog
                  trigger={<Button aria-label={`Remove ${name}`}>Remove</Button>}
                  title={`Remove ${name}?`}
                  description="They lose access at once. This can't be undone."
                  confirm="Remove"
                  onConfirm={() => setPeople((all) => all.filter((one) => one.email !== email))}
                />
              ),
            },
          ]}
        />
        <Card title="Invite someone" level={2}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setPeople((all) => [...all, invited])
              setInvited(nobody)
            }}
          >
            <Stack gap={4}>
              <Field label="Name">
                <Input
                  required
                  value={invited.name}
                  onValueChange={(name: string) => setInvited((now) => ({ ...now, name }))}
                />
              </Field>
              <Field label="Email">
                <Input
                  required
                  type="email"
                  value={invited.email}
                  onValueChange={(email: string) => setInvited((now) => ({ ...now, email }))}
                />
              </Field>
              <Field label="Role">
                <Select
                  items={roles}
                  value={invited.role}
                  onValueChange={(role: string | null) => setInvited((now) => ({ ...now, role: role ?? 'Viewer' }))}
                />
              </Field>
              <Button kind="action" type="submit">
                Invite
              </Button>
            </Stack>
          </form>
        </Card>
      </Stack>
    </main>
  )
}
