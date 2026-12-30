import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'popover',
  type: 'registry:ui',
  title: 'Popover',
  description: 'A few controls beside the button that opens them.',
  aka: ['floating panel', 'small form', 'flyout', 'quick settings'],
  group: 'Over the page',
  needs: ['base'],
  files: [{ path: 'popover.tsx', type: 'registry:ui', target: '@ui/popover.tsx' }],
} satisfies Entry
