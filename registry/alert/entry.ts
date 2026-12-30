import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'alert',
  type: 'registry:ui',
  title: 'Alert',
  description: 'A message in the page about what went wrong, or went well.',
  group: 'Display',
  needs: ['base', 'badge', 'stack'],
  files: [{ path: 'alert.tsx', type: 'registry:ui', target: '@ui/alert.tsx' }],
} satisfies Entry
