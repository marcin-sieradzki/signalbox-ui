import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'tabs',
  type: 'registry:ui',
  title: 'Tabs',
  description: 'Parts of one page that take turns in the same place.',
  aka: ['tab bar', 'sections', 'switch between pages', 'account settings pages'],
  group: 'Layout',
  needs: ['base'],
  files: [{ path: 'tabs.tsx', type: 'registry:ui', target: '@ui/tabs.tsx' }],
} satisfies Entry
