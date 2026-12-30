import { useRef, useState } from 'react'

import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Stack } from '@/components/ui/stack'
import { InviteForm } from '@/invite-form'
import { MemberList } from '@/member-list'
import { firstMembers, type Member } from '@/members'

export function App() {
  const [members, setMembers] = useState(firstMembers)
  const [news, setNews] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  function invite(person: Omit<Member, 'id'>) {
    setMembers((all) => [...all, { ...person, id: crypto.randomUUID() }])
    setNews(`${person.name} is now in the workspace.`)
  }

  function remove(gone: Member) {
    setMembers((all) => all.filter((member) => member.id !== gone.id))
    setNews(`${gone.name} is no longer in the workspace.`)
    // The button that had focus leaves with its row.
    setTimeout(() => {
      if (document.activeElement === document.body) heading.current?.focus()
    }, 300)
  }

  return (
    <main className="min-h-dvh bg-page px-4 py-8 font-text text-ink scheme-light sm:px-8 dark:scheme-dark">
      <Stack gap={6} className="mx-auto w-full max-w-4xl">
        <h1 ref={heading} tabIndex={-1} className="font-display text-3xl font-semibold outline-ink">
          Workspace members
        </h1>
        <InviteForm members={members} onInvite={invite} />
        <Card title="Members" level={2}>
          {members.length ? (
            <MemberList
              members={members}
              onRoleChange={(id, role) =>
                setMembers((all) => all.map((member) => (member.id === id ? { ...member, role } : member)))
              }
              onRemove={remove}
            />
          ) : (
            <EmptyState title="Nobody is here">Add a person with the form above.</EmptyState>
          )}
        </Card>
        <p role="status" className="sr-only">
          {news}
        </p>
      </Stack>
    </main>
  )
}
