import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { roleChoices, type Member, type Role } from '@/members'

type Props = {
  members: Member[]
  onRoleChange: (id: string, role: Role) => void
  onRemove: (member: Member) => void
}

export function MemberList({ members, onRoleChange, onRemove }: Props) {
  // Two people may share a name, and every control still has to say whose it is.
  const who = ({ name, email }: Member) =>
    members.filter((other) => other.name === name).length > 1 ? `${name} (${email})` : name

  return (
    <Table
      label="Members"
      rows={members}
      rowKey={(member) => member.id}
      columns={[
        { title: 'Name', cell: (member) => <span className="wrap-anywhere">{member.name}</span> },
        { title: 'Email', cell: (member) => member.email },
        {
          title: 'Role',
          cell: (member) => (
            <Select
              // "Access", so that "Role" finds only the field of the form.
              aria-label={`Access for ${who(member)}`}
              items={roleChoices}
              value={member.role}
              onValueChange={(next) => next && onRoleChange(member.id, next as Role)}
              className="min-w-28"
            />
          ),
        },
        {
          title: 'Actions',
          cell: (member) => (
            <AlertDialog
              trigger={<Button aria-label={`Remove ${who(member)}`}>Remove</Button>}
              title={`Remove ${who(member)}?`}
              description={`${member.name} (${member.email}) leaves the workspace. This can't be undone.`}
              // Not just "Remove", which an agent would take for the button in a row.
              confirm="Yes, remove"
              onConfirm={() => onRemove(member)}
            />
          ),
        },
      ]}
    />
  )
}
