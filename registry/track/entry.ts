import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'track',
  type: 'registry:ui',
  title: 'Track',
  description: 'One Run drawn as a ring with a piece for each Stop, and the same Stops as a list.',
  aka: ['timeline', 'progress ring', 'stepper', 'workflow', 'steps', 'where the agent is', 'pipeline'],
  group: 'Runs',
  needs: ['base', 'run', 'stop'],
  files: [{ path: 'track.tsx', type: 'registry:ui', target: '@ui/track.tsx' }],
} satisfies Entry
