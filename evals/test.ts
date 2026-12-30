// Tests the scoring itself, with an app that does what each brief asks and one that doesn't. No model takes part.
//   node evals/test.ts [--keep]
import assert from 'node:assert/strict'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { makeApp, makeBase } from './apps.ts'
import { score, screens, type Screen } from './score.ts'

const failsWhenBad: Record<Screen, string[]> = {
  members: [
    'An agent invites someone',
    "An agent changes one person's role",
    'An agent cannot remove anyone by itself',
    'A person removes someone, after confirming',
  ],
  settings: [
    'An agent changes the settings and saves them',
    'An address that is not one is not saved, and the page says so',
    'Pausing everything holds the three switches',
  ],
  release: ['An agent cannot approve'],
}

const folder = await mkdtemp(join(tmpdir(), 'signalbox-evals-'))
try {
  const base = await makeBase(folder)
  for (const screen of screens) {
    for (const kind of ['good', 'bad'] as const) {
      const app = join(folder, `${screen}-${kind}`)
      await makeApp(base, app, kind === 'good' ? 'strict' : 'components')
      await cp(join(import.meta.dirname, 'samples', screen, `${kind}.tsx`), join(app, 'src/app.tsx'))
      const result = await score(app, screen, process.argv.includes('--keep') ? app : undefined)
      console.log(`${screen}, ${kind}: ${JSON.stringify(result, null, 2)}`)
      assert.ok(result.builds, result.problem)
      const failed = result.tasks.filter(({ done }) => !done).map(({ name }) => name)
      assert.deepEqual(failed, kind === 'good' ? [] : failsWhenBad[screen])
      if (kind === 'good') assert.deepEqual([...result.misuse, ...result.strict, ...result.accessibility], [])
    }
  }
  const app = join(folder, 'members-bad')
  await cp(join(import.meta.dirname, 'samples/broken.tsx'), join(app, 'src/app.tsx'))
  const { builds, problem, tasks } = await score(app, 'members')
  assert.equal(builds, false)
  assert.match(problem!, /TS2322/)
  assert.deepEqual(tasks, [])
  console.log('The scoring tells the good apps from the bad ones')
  if (!process.argv.includes('--keep')) await rm(folder, { recursive: true, force: true })
} catch (error) {
  console.error(`The apps are left in ${folder}`)
  throw error
}
