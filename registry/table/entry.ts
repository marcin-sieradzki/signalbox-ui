import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'table',
  type: 'registry:ui',
  title: 'Table',
  description: 'Rows that are compared by column.',
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'table.tsx', type: 'registry:ui', target: '@ui/table.tsx' }],
} satisfies Entry
