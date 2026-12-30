import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'message-list',
  type: 'registry:ui',
  title: 'Message List',
  description: 'A chat between a person and an agent, which follows new messages.',
  aka: ['chat', 'conversation', 'thread', 'transcript', 'stream a reply', 'messages'],
  group: 'Chat',
  needs: ['base', 'badge', 'button', 'stack'],
  files: [{ path: 'message-list.tsx', type: 'registry:ui', target: '@ui/message-list.tsx' }],
} satisfies Entry
