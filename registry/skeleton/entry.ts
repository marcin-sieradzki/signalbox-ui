import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'skeleton',
  type: 'registry:ui',
  title: 'Skeleton',
  description: 'The shape of what is loading.',
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'skeleton.tsx', type: 'registry:ui', target: '@ui/skeleton.tsx' }],
} satisfies Entry
