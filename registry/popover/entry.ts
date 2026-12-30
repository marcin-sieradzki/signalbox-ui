import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'popover',
  type: 'registry:ui',
  title: 'Popover',
  description: 'A few controls beside the button that opens them.',
  group: 'Over the page',
  needs: ['base'],
  files: [{ path: 'popover.tsx', type: 'registry:ui', target: '@ui/popover.tsx' }],
} satisfies Entry
