import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Stack } from '@/components/ui/stack'

import { roles, type Person, type Role } from './members'

export function InviteForm({ people, onInvite }: { people: Person[]; onInvite: (person: Omit<Person, 'id'>) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Viewer')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  // A new key gives fresh fields, so the emptied ones don't show "required".
  const [sent, setSent] = useState(0)

  function invite(event: FormEvent) {
    event.preventDefault()
    const person = { name: name.trim(), email: email.trim(), role }
    const taken = people.find((one) => one.email.toLowerCase() === person.email.toLowerCase())
    const found = {
      name: person.name ? undefined : 'Write the name of the person.',
      email: taken ? `${taken.name} already has this email. Use another one.` : undefined,
    }
    setErrors(found)
    if (found.name || found.email) return
    onInvite(person)
    setName('')
    setEmail('')
    setRole('Viewer')
    setSent(sent + 1)
  }

  return (
    <Stack render={<form onSubmit={invite} aria-labelledby="invite-heading" />} gap={4} align="start">
      <Stack key={sent} gap={4} className="w-full">
        <Field label="Name" name="name" error={errors.name}>
          <Input
            required
            autoComplete="off"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setErrors((old) => ({ ...old, name: undefined }))
            }}
          />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <Input
            required
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setErrors((old) => ({ ...old, email: undefined }))
            }}
          />
        </Field>
        <Field label="Role" name="role">
          <RadioGroup options={roles} value={role} onValueChange={(next) => setRole(next as Role)} />
        </Field>
      </Stack>
      <Button type="submit" kind="action">
        Invite
      </Button>
    </Stack>
  )
}
