export const roles = ['Admin', 'Editor', 'Viewer'] as const

export type Role = (typeof roles)[number]

export type Member = { id: string; name: string; email: string; role: Role }

export const roleChoices = roles.map((role) => ({ value: role, label: role }))

export const firstMembers: Member[] = [
  { id: 'anna', name: 'Anna Berg', email: 'anna@example.com', role: 'Admin' },
  { id: 'jonas', name: 'Jonas Lind', email: 'jonas@example.com', role: 'Editor' },
  { id: 'mia', name: 'Mia Falk', email: 'mia@example.com', role: 'Viewer' },
]
