import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'ring',
  type: 'registry:ui',
  title: 'Ring',
  description: 'One Run drawn as a ring with a piece for each Step, and the same Steps as a list.',
  aka: ['track', 'timeline', 'progress ring', 'stepper', 'workflow', 'steps', 'where the agent is', 'pipeline'],
  group: 'Runs',
  needs: ['base', 'run', 'step'],
  files: [{ path: 'ring.tsx', type: 'registry:ui', target: '@ui/ring.tsx' }],
} satisfies Entry
