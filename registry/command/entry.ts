import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'command',
  type: 'registry:ui',
  title: 'Command',
  description: 'Finds a thing to do by typing a part of its name.',
  aka: ['command palette', 'cmd k', 'quick actions', 'search actions', 'shortcuts'],
  group: 'Actions',
  needs: ['base', 'menu'],
  files: [{ path: 'command.tsx', type: 'registry:ui', target: '@ui/command.tsx' }],
} satisfies Entry
