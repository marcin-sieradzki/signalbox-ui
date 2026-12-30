import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'avatar',
  type: 'registry:ui',
  title: 'Avatar',
  description: 'A person, as a picture or two letters.',
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'avatar.tsx', type: 'registry:ui', target: '@ui/avatar.tsx' }],
} satisfies Entry
