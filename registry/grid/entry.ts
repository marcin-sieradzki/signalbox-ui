import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'grid',
  type: 'registry:ui',
  title: 'Grid',
  description: 'Puts things in equal columns, so they line up across rows too.',
  aka: ['columns', 'photo gallery', 'tile layout'],
  group: 'Layout',
  needs: ['base'],
  files: [{ path: 'grid.tsx', type: 'registry:ui', target: '@ui/grid.tsx' }],
} satisfies Entry
