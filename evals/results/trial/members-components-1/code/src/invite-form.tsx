import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { roleChoices, type Member, type Role } from '@/members'

type Props = {
  members: Member[]
  onInvite: (person: Omit<Member, 'id'>) => void
}

export function InviteForm({ members, onInvite }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Viewer')
  const [taken, setTaken] = useState('')

  function invite(event: FormEvent) {
    event.preventDefault()
    const address = email.trim()
    const holder = members.find((member) => member.email.toLowerCase() === address.toLowerCase())
    if (holder) {
      setTaken(`${holder.name} already has this address. Use another one.`)
      return
    }
    onInvite({ name: name.trim(), email: address, role })
    setName('')
    setEmail('')
    setRole('Viewer')
  }

  return (
    // Not "Invite someone": agents match names by their words, and "Invite" is the button's.
    <Card title="Add a person" level={2}>
      <form onSubmit={invite}>
        <Stack direction={{ base: 'down', lg: 'across' }} gap={4} align="start">
          <Field label="Name" className="w-full">
            <Input name="name" value={name} onValueChange={setName} required pattern=".*\S.*" autoComplete="off" />
          </Field>
          <Field label="Email" error={taken || undefined} className="w-full">
            <Input
              name="email"
              type="email"
              value={email}
              onValueChange={(next) => {
                setEmail(next)
                setTaken('')
              }}
              required
              autoComplete="off"
            />
          </Field>
          <Field label="Role" className="w-full lg:max-w-40">
            <Select name="role" items={roleChoices} value={role} onValueChange={(next) => next && setRole(next as Role)} />
          </Field>
          {/* Level with the controls, under the height of a label. */}
          <Button kind="action" type="submit" className="w-full lg:mt-6.5 lg:w-auto">
            Invite
          </Button>
        </Stack>
      </form>
    </Card>
  )
}
