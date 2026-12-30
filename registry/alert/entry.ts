import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'alert',
  type: 'registry:ui',
  title: 'Alert',
  description: 'A message in the page about what went wrong, or went well.',
  aka: ['banner', 'callout', 'inline error', 'notice', 'warning', 'went wrong', 'offline', 'connection lost'],
  group: 'Display',
  needs: ['base', 'badge', 'stack'],
  files: [{ path: 'alert.tsx', type: 'registry:ui', target: '@ui/alert.tsx' }],
} satisfies Entry
