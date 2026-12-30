export type Role = 'Admin' | 'Editor' | 'Viewer'

export type Person = { id: string; name: string; email: string; role: Role }

export const roles: { value: Role; label: Role }[] = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
]

export const firstPeople: Person[] = [
  { id: 'anna', name: 'Anna Berg', email: 'anna@example.com', role: 'Admin' },
  { id: 'jonas', name: 'Jonas Lind', email: 'jonas@example.com', role: 'Editor' },
  { id: 'mia', name: 'Mia Falk', email: 'mia@example.com', role: 'Viewer' },
]
