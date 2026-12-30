import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'field',
  type: 'registry:ui',
  title: 'Field',
  description: 'Joins a label, help and an error to the control inside it.',
  aka: ['form label', 'help text', 'validation', 'error message under an input'],
  group: 'Forms',
  needs: ['base'],
  files: [{ path: 'field.tsx', type: 'registry:ui', target: '@ui/field.tsx' }],
} satisfies Entry
