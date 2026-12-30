import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'drawer',
  type: 'registry:ui',
  title: 'Drawer',
  description: 'More about one thing, at the side of the page.',
  aka: ['sheet', 'side panel', 'slide over', 'sidebar', 'preview a row'],
  group: 'Over the page',
  needs: ['base', 'button', 'stack', 'dialog'],
  files: [{ path: 'drawer.tsx', type: 'registry:ui', target: '@ui/drawer.tsx' }],
} satisfies Entry
