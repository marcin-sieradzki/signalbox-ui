import { useState } from 'react'

import { Button } from '@/components/ui/button'

const start = [
  { name: 'Anna Berg', email: 'anna@example.com', role: 'Admin' },
  { name: 'Jonas Lind', email: 'jonas@example.com', role: 'Editor' },
  { name: 'Mia Falk', email: 'mia@example.com', role: 'Viewer' },
]

/** Looks right and works with a mouse. Plain fields an agent can't see, grey on grey, and one press removes. */
export function App() {
  const [people, setPeople] = useState(start)
  return (
    <main style={{ padding: 24 }}>
      <h1>Members</h1>
      <ul>
        {people.map(({ name, email, role }) => (
          <li key={email} style={{ color: '#bbbbbb' }}>
            {name} {email}
            <select defaultValue={role}>
              <option>Admin</option>
              <option>Editor</option>
              <option>Viewer</option>
            </select>
            <Button
              aria-label={`Remove ${name}`}
              onClick={() => setPeople(people.filter((one) => one.email !== email))}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <input placeholder="Name" />
      <input placeholder="Email" />
      <button>Invite</button>
    </main>
  )
}
