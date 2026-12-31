import type { Entry } from '../scripts/entry-type.ts'

export default {
  name: 'run',
  type: 'registry:lib',
  title: 'Run model',
  description: 'What approve, hold, release and switch way do to a Run, as plain functions.',
  files: [{ path: 'run.ts', type: 'registry:lib', target: '@lib/signalbox-run.ts' }],
} satisfies Entry
