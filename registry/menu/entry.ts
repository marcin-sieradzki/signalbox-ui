import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'menu',
  type: 'registry:ui',
  title: 'Menu',
  description: 'A short list of things to do, behind a button.',
  group: 'Actions',
  needs: ['base', 'popover'],
  files: [{ path: 'menu.tsx', type: 'registry:ui', target: '@ui/menu.tsx' }],
} satisfies Entry
