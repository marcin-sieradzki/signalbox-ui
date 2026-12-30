import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'avatar',
  type: 'registry:ui',
  title: 'Avatar',
  description: 'A person, as a picture or two letters.',
  aka: ['profile picture', 'user photo', 'initials', 'face', 'round picture', 'who is in the team'],
  group: 'Display',
  needs: ['base'],
  files: [{ path: 'avatar.tsx', type: 'registry:ui', target: '@ui/avatar.tsx' }],
} satisfies Entry
