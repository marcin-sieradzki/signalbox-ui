import { useRef, useState } from 'react'

import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { Table } from '@/components/ui/table'

import { InviteForm } from './invite-form'
import { FIRST_MEMBERS, ROLES, type Member } from './members'

export function App() {
  const [members, setMembers] = useState(FIRST_MEMBERS)
  // Kept after the dialog closes, so its words stay while it fades out.
  const [removing, setRemoving] = useState<Member>()
  const [asking, setAsking] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  // Two people may share a name, but no two controls may.
  const called = ({ name, email }: Member) =>
    members.filter((other) => other.name === name).length > 1 ? `${name} (${email})` : name

  function remove(email: string) {
    setMembers((all) => all.filter((member) => member.email !== email))
    setAsking(false)
    // The button that opened the dialog is gone, so focus needs a new place once the dialog lets go of it.
    setTimeout(() => heading.current?.focus(), 250)
  }

  return (
    <main className="min-h-dvh bg-page px-4 py-8 font-text text-ink">
      <Stack gap={6} className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-semibold">Workspace members</h1>

        <Stack gap={4} render={<section aria-labelledby="people-heading" />} className="rounded-panel bg-panel p-4">
          <h2 id="people-heading" ref={heading} tabIndex={-1} className="font-display text-xl font-semibold">
            People
          </h2>
          {members.length === 0 ? (
            <EmptyState title="Nobody is in the workspace">Invite someone with the form below.</EmptyState>
          ) : (
            <Table
              label="Workspace members"
              rows={members}
              rowKey={(member) => member.email}
              columns={[
                { title: 'Name', cell: (member) => member.name },
                { title: 'Email', cell: (member) => member.email },
                {
                  title: 'Role',
                  cell: (member) => (
                    <Select
                      aria-label={`Role of ${called(member)}`}
                      items={ROLES}
                      value={member.role}
                      onValueChange={(role) => {
                        if (!role) return
                        setMembers((all) => all.map((one) => (one.email === member.email ? { ...one, role } : one)))
                      }}
                      className="w-32"
                    />
                  ),
                },
                {
                  title: 'Actions',
                  align: 'end',
                  cell: (member) => (
                    <Button
                      aria-haspopup="dialog"
                      onClick={() => {
                        setRemoving(member)
                        setAsking(true)
                      }}
                    >
                      Remove {called(member)}
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Stack>

        <div className="rounded-panel bg-panel p-4">
          <InviteForm members={members} onInvite={(member) => setMembers((all) => [...all, member])} />
        </div>
      </Stack>

      {removing && (
        <AlertDialog
          open={asking}
          onOpenChange={setAsking}
          title={`Remove ${called(removing)}?`}
          description={`${removing.name} (${removing.email}) is taken out of the workspace. This can't be undone.`}
          confirm="Remove"
          onConfirm={() => remove(removing.email)}
        />
      )}
    </main>
  )
}
