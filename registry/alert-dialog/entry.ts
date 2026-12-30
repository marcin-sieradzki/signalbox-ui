import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'alert-dialog',
  type: 'registry:ui',
  title: 'Alert Dialog',
  description: 'Asks a person before something that can not be undone.',
  aka: ['confirm', 'confirmation', 'are you sure', 'delete', 'irreversible'],
  group: 'Over the page',
  needs: ['base', 'button', 'stack', 'dialog'],
  files: [{ path: 'alert-dialog.tsx', type: 'registry:ui', target: '@ui/alert-dialog.tsx' }],
} satisfies Entry
