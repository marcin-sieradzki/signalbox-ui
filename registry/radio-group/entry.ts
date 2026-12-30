import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'radio-group',
  type: 'registry:ui',
  title: 'Radio Group',
  description: 'One choice out of a few, with all of them in sight.',
  aka: ['radio button', 'pick one', 'single choice', 'one option'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'radio-group.tsx', type: 'registry:ui', target: '@ui/radio-group.tsx' }],
} satisfies Entry
