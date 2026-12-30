import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Stack } from '@/components/ui/stack'

import { ROLES, type Member } from './members'

const empty: Member = { name: '', email: '', role: 'Viewer' }

export function InviteForm({ members, onInvite }: { members: Member[]; onInvite: (member: Member) => void }) {
  const [draft, setDraft] = useState(empty)
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  function invite(event: FormEvent) {
    event.preventDefault()
    const name = draft.name.trim()
    const email = draft.email.trim()
    const taken = members.some((member) => member.email.toLowerCase() === email.toLowerCase())
    const found = {
      name: name ? undefined : 'Write a name.',
      email: !email ? 'Write an email address.' : taken ? `${email} is already in the workspace.` : undefined,
    }
    setErrors(found)
    if (found.name || found.email) return
    onInvite({ name, email, role: draft.role })
    setDraft(empty)
  }

  return (
    <Stack gap={4} align="start" render={<form onSubmit={invite} aria-labelledby="invite-heading" />}>
      <h2 id="invite-heading" className="font-display text-xl font-semibold">
        Invite someone
      </h2>
      <Field label="Name" error={errors.name} className="w-full">
        <Input
          required
          autoComplete="off"
          value={draft.name}
          onChange={(event) => {
            setDraft({ ...draft, name: event.target.value })
            setErrors({ ...errors, name: undefined })
          }}
        />
      </Field>
      <Field label="Email" error={errors.email} className="w-full">
        <Input
          required
          type="email"
          autoComplete="off"
          value={draft.email}
          onChange={(event) => {
            setDraft({ ...draft, email: event.target.value })
            setErrors({ ...errors, email: undefined })
          }}
        />
      </Field>
      <Field label="Role">
        <RadioGroup options={ROLES} value={draft.role} onValueChange={(role) => setDraft({ ...draft, role: String(role) })} />
      </Field>
      <Button type="submit" kind="action">
        Invite
      </Button>
    </Stack>
  )
}
