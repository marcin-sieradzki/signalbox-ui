import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'date-picker',
  type: 'registry:ui',
  title: 'Date Picker',
  description: 'A day, or a first and a last day, typed or picked from a calendar.',
  aka: ['calendar', 'date range', 'check in and check out', 'due date', 'choose a day'],
  group: 'Forms',
  needs: ['base', 'button', 'field', 'popover', 'select'],
  files: [{ path: 'date-picker.tsx', type: 'registry:ui', target: '@ui/date-picker.tsx' }],
} satisfies Entry
