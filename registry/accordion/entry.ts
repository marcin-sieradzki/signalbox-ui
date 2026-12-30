import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'accordion',
  type: 'registry:ui',
  title: 'Accordion',
  description: 'Sections that open under their headings.',
  aka: ['faq', 'collapsible', 'expander', 'disclosure', 'questions and answers'],
  group: 'Layout',
  needs: ['base'],
  files: [{ path: 'accordion.tsx', type: 'registry:ui', target: '@ui/accordion.tsx' }],
} satisfies Entry
