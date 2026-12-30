import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Stack } from '@/components/ui/stack'

const people = [
  { name: 'Anna Holm', status: 'done', word: 'Joined' },
  { name: 'Jonas', status: 'done', word: 'Joined' },
  { name: 'Mia Lind', status: 'planned', word: 'Invited' },
  { name: 'Oscar', status: 'waiting', word: 'Declined' },
] as const

/** With the name beside it, only the name is read out. */
export function People() {
  return (
    <Stack gap={3} className="w-full max-w-xs font-text text-sm text-ink">
      {people.map(({ name, status, word }) => (
        <Stack key={name} direction="across" gap={3} align="center">
          <Avatar name={name} nameIsBeside />
          <span className="flex-1 font-semibold">{name}</span>
          <Badge status={status}>{word}</Badge>
        </Stack>
      ))}
    </Stack>
  )
}
