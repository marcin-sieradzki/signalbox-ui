import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'composer',
  type: 'registry:ui',
  title: 'Composer',
  description: 'Where a person writes to an agent, and stops its reply.',
  aka: ['chat input', 'prompt box', 'message box', 'send message', 'ask the agent', 'talk to a bot'],
  group: 'Chat',
  needs: ['base', 'button', 'stack'],
  files: [{ path: 'composer.tsx', type: 'registry:ui', target: '@ui/composer.tsx' }],
} satisfies Entry
