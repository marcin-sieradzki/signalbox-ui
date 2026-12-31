import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'step',
  type: 'registry:ui',
  title: 'Step',
  description: 'One step of a Run: its name, and its state as a shape and a word.',
  aka: ['step', 'one step', 'task status'],
  group: 'Runs',
  needs: ['base', 'badge', 'run'],
  files: [{ path: 'step.tsx', type: 'registry:ui', target: '@ui/step.tsx' }],
} satisfies Entry
