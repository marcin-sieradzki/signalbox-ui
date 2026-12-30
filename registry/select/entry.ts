import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'select',
  type: 'registry:ui',
  title: 'Select',
  description: 'One choice out of a list that opens.',
  aka: ['dropdown', 'picklist', 'choose from a list', 'select box'],
  group: 'Forms',
  needs: ['base', 'field', 'popover'],
  files: [{ path: 'select.tsx', type: 'registry:ui', target: '@ui/select.tsx' }],
} satisfies Entry
