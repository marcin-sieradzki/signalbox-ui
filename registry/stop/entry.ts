import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'stop',
  type: 'registry:ui',
  title: 'Stop',
  description: 'One step of a Run: its name, and its state as a shape and a word.',
  aka: ['step', 'one step', 'task status'],
  group: 'Runs',
  needs: ['base', 'badge', 'run'],
  files: [{ path: 'stop.tsx', type: 'registry:ui', target: '@ui/stop.tsx' }],
} satisfies Entry
