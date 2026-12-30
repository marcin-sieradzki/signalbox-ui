import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'textarea',
  type: 'registry:ui',
  title: 'Textarea',
  description: 'Several lines of text, in a box that grows with them.',
  aka: ['multiline text', 'long text', 'comment', 'several lines', 'notes', 'description', 'bio'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'textarea.tsx', type: 'registry:ui', target: '@ui/textarea.tsx' }],
} satisfies Entry
