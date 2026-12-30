import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'signal',
  type: 'registry:ui',
  title: 'Signal',
  description: 'Where a person lets a Run go on, stops it or sends it another way.',
  group: 'Runs',
  needs: ['base', 'run', 'button', 'stack'],
  files: [{ path: 'signal.tsx', type: 'registry:ui', target: '@ui/signal.tsx' }],
} satisfies Entry
