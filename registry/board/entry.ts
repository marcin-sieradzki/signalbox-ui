import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'board',
  type: 'registry:ui',
  title: 'Board',
  description: 'Several Runs together, with the controls and the Log of the one a person is looking at.',
  aka: ['dashboard', 'several agents', 'all runs', 'overview', 'monitor'],
  group: 'Runs',
  needs: ['base', 'run', 'button', 'stack', 'step', 'ring', 'approval', 'log'],
  files: [{ path: 'board.tsx', type: 'registry:ui', target: '@ui/board.tsx' }],
} satisfies Entry
