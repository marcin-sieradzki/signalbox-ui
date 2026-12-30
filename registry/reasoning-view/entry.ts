import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'reasoning-view',
  type: 'registry:ui',
  title: 'Reasoning View',
  description: 'How the agent chose, closed until a person opens it.',
  aka: ['thinking', 'chain of thought', 'explain why', 'why the agent', 'rationale'],
  group: 'Chat',
  needs: ['base'],
  files: [{ path: 'reasoning-view.tsx', type: 'registry:ui', target: '@ui/reasoning-view.tsx' }],
} satisfies Entry
