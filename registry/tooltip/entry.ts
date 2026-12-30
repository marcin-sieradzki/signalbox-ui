import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'tooltip',
  type: 'registry:ui',
  title: 'Tooltip',
  description: 'The name of a button that shows only an icon.',
  aka: ['hint', 'hover text', 'icon name', 'icon button'],
  group: 'Over the page',
  needs: ['base'],
  files: [{ path: 'tooltip.tsx', type: 'registry:ui', target: '@ui/tooltip.tsx' }],
} satisfies Entry
