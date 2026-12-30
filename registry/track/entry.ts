import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'track',
  type: 'registry:ui',
  title: 'Track',
  description: 'One Run drawn as a line of Stops, across or down.',
  group: 'Runs',
  needs: ['base', 'run', 'stop'],
  files: [{ path: 'track.tsx', type: 'registry:ui', target: '@ui/track.tsx' }],
} satisfies Entry
