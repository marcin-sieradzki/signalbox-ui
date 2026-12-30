import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'combobox',
  type: 'registry:ui',
  title: 'Combobox',
  description: 'One choice out of many, found by typing a part of it.',
  aka: ['autocomplete', 'typeahead', 'searchable dropdown', 'search a long list', 'choose a country'],
  group: 'Forms',
  needs: ['base', 'field', 'select'],
  files: [{ path: 'combobox.tsx', type: 'registry:ui', target: '@ui/combobox.tsx' }],
} satisfies Entry
