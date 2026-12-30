import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'log',
  type: 'registry:ui',
  title: 'Log',
  description: 'What the agent and the person did in a Run, newest first.',
  group: 'Runs',
  needs: ['base', 'run'],
  files: [{ path: 'log.tsx', type: 'registry:ui', target: '@ui/log.tsx' }],
} satisfies Entry
