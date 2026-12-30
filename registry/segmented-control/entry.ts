import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'segmented-control',
  type: 'registry:ui',
  title: 'Segmented Control',
  description: 'Switches between a few views of the same thing.',
  group: 'Forms',
  needs: ['base'],
  files: [{ path: 'segmented-control.tsx', type: 'registry:ui', target: '@ui/segmented-control.tsx' }],
} satisfies Entry
