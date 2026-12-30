import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'dialog',
  type: 'registry:ui',
  title: 'Dialog',
  description: 'A short task over the page, which waits until it is closed.',
  aka: ['modal', 'popup', 'window', 'overlay', 'lightbox', 'edit in place', 'without leaving the page'],
  group: 'Over the page',
  needs: ['base', 'button', 'stack'],
  files: [{ path: 'dialog.tsx', type: 'registry:ui', target: '@ui/dialog.tsx' }],
} satisfies Entry
