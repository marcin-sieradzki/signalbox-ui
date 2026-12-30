export const ROLES = ['Admin', 'Editor', 'Viewer'].map((role) => ({ value: role, label: role }))

export type Member = { name: string; email: string; role: string }

export const FIRST_MEMBERS: Member[] = [
  { name: 'Anna Berg', email: 'anna@example.com', role: 'Admin' },
  { name: 'Jonas Lind', email: 'jonas@example.com', role: 'Editor' },
  { name: 'Mia Falk', email: 'mia@example.com', role: 'Viewer' },
]
