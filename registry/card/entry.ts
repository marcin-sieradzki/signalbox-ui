import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'card',
  type: 'registry:ui',
  title: 'Card',
  description: 'A panel for one thing, with its title and what can be done with it.',
  group: 'Display',
  needs: ['base', 'stack'],
  files: [{ path: 'card.tsx', type: 'registry:ui', target: '@ui/card.tsx' }],
} satisfies Entry
