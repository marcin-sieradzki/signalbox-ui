import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'slider',
  type: 'registry:ui',
  title: 'Slider',
  description: 'Sets a number by feel, where close is good enough.',
  aka: ['range', 'drag a value', 'volume', 'budget'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'slider.tsx', type: 'registry:ui', target: '@ui/slider.tsx' }],
} satisfies Entry
