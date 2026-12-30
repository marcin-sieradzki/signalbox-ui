import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'input',
  type: 'registry:ui',
  title: 'Input',
  description: 'One line of text a person can type.',
  aka: ['text field', 'text box', 'email', 'password', 'type a name'],
  group: 'Forms',
  needs: ['base', 'field'],
  files: [{ path: 'input.tsx', type: 'registry:ui', target: '@ui/input.tsx' }],
} satisfies Entry
