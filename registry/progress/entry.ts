import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'progress',
  type: 'registry:ui',
  title: 'Progress',
  description: 'How far work has come, when it can be counted.',
  aka: ['progress bar', 'percent', 'upload', 'how far', 'loading bar', 'how many are done'],
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'progress.tsx', type: 'registry:ui', target: '@ui/progress.tsx' }],
} satisfies Entry
