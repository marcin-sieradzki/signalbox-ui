import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'tool-call',
  type: 'registry:ui',
  title: 'Tool Call',
  description: 'One thing the agent does with a tool, shown in a chat. It can share a Run with a Track.',
  group: 'Chat',
  needs: ['base', 'badge', 'run', 'signal', 'stack', 'stop'],
  files: [{ path: 'tool-call.tsx', type: 'registry:ui', target: '@ui/tool-call.tsx' }],
} satisfies Entry
