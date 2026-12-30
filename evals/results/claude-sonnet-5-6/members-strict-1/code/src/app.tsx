import { useRef, useState } from 'react'

import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { Table } from '@/components/ui/table'

import { InviteForm } from './invite-form'
import { firstPeople, roles, type Person, type Role } from './members'

export function App() {
  const [people, setPeople] = useState(firstPeople)
  // Kept after closing, so the dialog keeps its words while it fades out.
  const [asked, setAsked] = useState<Person>()
  const [asking, setAsking] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  // Controls in two rows must not share a name, even when two people do.
  const called = (person: Person) =>
    people.some((other) => other.id !== person.id && other.name === person.name)
      ? `${person.name} (${person.email})`
      : person.name

  return (
    <main className="min-h-dvh bg-page px-4 py-10 font-text text-ink">
      <Stack gap={8} className="mx-auto max-w-3xl">
        <h1 className="font-display text-2xl font-semibold">Workspace members</h1>

        <Stack render={<section aria-labelledby="people-heading" />} gap={4} className="rounded-panel bg-panel p-4">
          <h2 id="people-heading" ref={heading} tabIndex={-1} className="font-display text-xl font-semibold">
            People
          </h2>
          {people.length === 0 ? (
            <EmptyState title="No people in this workspace">Invite someone with the form below.</EmptyState>
          ) : (
            <Table
              label="People in this workspace"
              rows={people}
              rowKey={(person) => person.id}
              columns={[
                { title: 'Name', cell: (person) => person.name },
                { title: 'Email', cell: (person) => person.email },
                {
                  title: 'Role',
                  cell: (person) => (
                    <Select
                      aria-label={`Role of ${called(person)}`}
                      items={roles}
                      value={person.role}
                      onValueChange={(role) => {
                        if (!role) return
                        setPeople((old) =>
                          old.map((one) => (one.id === person.id ? { ...one, role: role as Role } : one)),
                        )
                      }}                    />
                  ),
                },
                {
                  title: 'Actions',
                  align: 'end',
                  cell: (person) => (
                    <Button
                      aria-haspopup="dialog"
                      onClick={() => {
                        setAsked(person)
                        setAsking(true)
                      }}
                    >
                      Remove {called(person)}
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Stack>

        <Stack render={<section />} gap={4} className="rounded-panel bg-panel p-4">
          <h2 id="invite-heading" className="font-display text-xl font-semibold">
            Invite someone
          </h2>
          <InviteForm
            people={people}
            onInvite={(person) => setPeople((old) => [...old, { ...person, id: crypto.randomUUID() }])}
          />
        </Stack>
      </Stack>

      {asked && (
        <AlertDialog
          open={asking}
          onOpenChange={setAsking}
          title={`Remove ${called(asked)}?`}
          description={`${asked.name} (${asked.email}) loses their place in this workspace. This can't be undone.`}
          confirm="Remove"
          onConfirm={() => {
            setPeople((old) => old.filter((one) => one.id !== asked.id))
            // The button that opened the dialog is gone, so focus needs a new place.
            setTimeout(() => heading.current?.focus(), 250)
          }}
        />
      )}
    </main>
  )
}
