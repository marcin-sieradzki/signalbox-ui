import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'tool-call',
  type: 'registry:ui',
  title: 'Tool Call',
  description: 'One thing the agent does with a tool, shown in a chat. It can share a Run with a Ring.',
  aka: ['function call', 'mcp call', 'action in chat', 'tool use', 'what the agent calls'],
  group: 'Chat',
  needs: ['base', 'badge', 'run', 'approval', 'stack', 'step'],
  files: [{ path: 'tool-call.tsx', type: 'registry:ui', target: '@ui/tool-call.tsx' }],
} satisfies Entry
