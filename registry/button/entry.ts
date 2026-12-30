import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'button',
  type: 'registry:ui',
  title: 'Button',
  description: 'Runs an action, and shows when it is still working.',
  aka: ['submit', 'press', 'click', 'call to action', 'cta', 'spinner'],
  group: 'Actions',
  needs: ['base'],
  files: [{ path: 'button.tsx', type: 'registry:ui', target: '@ui/button.tsx' }],
} satisfies Entry
