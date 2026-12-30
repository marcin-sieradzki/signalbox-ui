import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'badge',
  type: 'registry:ui',
  title: 'Badge',
  description: 'Where something stands, as a shape and a word.',
  aka: ['status', 'tag', 'chip', 'pill', 'label'],
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'badge.tsx', type: 'registry:ui', target: '@ui/badge.tsx' }],
} satisfies Entry
