import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'approval',
  type: 'registry:ui',
  title: 'Approval',
  description: 'Where a person lets a Run go on, stops it or sends it another way.',
  aka: [
    'approve',
    'approval',
    'human in the loop',
    'permission',
    'pause the agent',
    'hold',
    'switch way',
    'stop the agent',
    'allow the agent',
    'decide',
  ],
  group: 'Runs',
  needs: ['base', 'run', 'button', 'stack'],
  files: [{ path: 'approval.tsx', type: 'registry:ui', target: '@ui/approval.tsx' }],
} satisfies Entry
