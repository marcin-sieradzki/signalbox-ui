import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'toast',
  type: 'registry:ui',
  title: 'Toast',
  description: 'Says that something was done, and goes away.',
  aka: ['snackbar', 'notification', 'saved message', 'undo', 'success message', 'it worked', 'copied'],
  group: 'Over the page',
  needs: ['base', 'badge', 'button'],
  files: [{ path: 'toast.tsx', type: 'registry:ui', target: '@ui/toast.tsx' }],
} satisfies Entry
