import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'stack',
  type: 'registry:ui',
  title: 'Stack',
  description: 'Puts things under each other or side by side, with even space between them.',
  aka: ['spacing', 'layout', 'flex', 'row', 'column', 'gap'],
  group: 'Layout',
  needs: ['base'],
  files: [{ path: 'stack.tsx', type: 'registry:ui', target: '@ui/stack.tsx' }],
} satisfies Entry
