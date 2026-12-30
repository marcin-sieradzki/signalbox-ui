import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'empty-state',
  type: 'registry:ui',
  title: 'Empty State',
  description: 'What to do where there is nothing yet.',
  aka: ['no results', 'nothing here', 'blank', 'zero data', 'first use', 'first time'],
  group: 'Display',
  needs: ['base', 'stack'],
  files: [{ path: 'empty-state.tsx', type: 'registry:ui', target: '@ui/empty-state.tsx' }],
} satisfies Entry
