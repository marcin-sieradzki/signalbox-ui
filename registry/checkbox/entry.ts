import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'checkbox',
  type: 'registry:ui',
  title: 'Checkbox',
  description: 'One thing a person can say yes to, sent with the rest of a form.',
  aka: ['tick', 'check box', 'accept terms', 'multiple choice', 'select several'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'checkbox.tsx', type: 'registry:ui', target: '@ui/checkbox.tsx' }],
} satisfies Entry
