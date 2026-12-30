import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'switch',
  type: 'registry:ui',
  title: 'Switch',
  description: 'Turns one setting on or off, right away.',
  aka: ['toggle', 'on off', 'enable', 'turn on', 'setting', 'dark mode'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'switch.tsx', type: 'registry:ui', target: '@ui/switch.tsx' }],
} satisfies Entry
