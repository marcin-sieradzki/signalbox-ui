import { execFile } from 'node:child_process'
import { join, resolve } from 'node:path'

import { expect, test } from 'vitest'

const root = resolve(import.meta.dirname, '../..')
const run = (...args: string[]) =>
  new Promise<{ code: number; out: string }>((done) => {
    execFile('node', [join(root, 'kit/src/cli.ts'), ...args], { cwd: root }, (error, stdout, stderr) =>
      done({ code: error ? Number(error.code) : 0, out: stdout + stderr }),
    )
  })

// The app we install into in the registry's own test: plain HTML and Tailwind's defaults.
const app = 'registry/test/existing-app'

test('ends with 1, and gives the file, line, rule and what to use', async () => {
  const { code, out } = await run('check', app)
  expect(code).toBe(1)
  expect(out).toMatch(
    /existing-app\/src\/main\.tsx:\d+ {2}plain-control\n {2}An agent can't find a plain `<button>`\. Use Button\./,
  )
})

// Reads the whole repository twice, so it needs longer than the usual five seconds on a busy machine.
test('our own code has no findings, and every exception says why', async () => {
  const [all, exceptions] = await Promise.all([
    run('check', 'registry', 'site'),
    run('check', 'registry', 'site', '--exceptions'),
  ])
  expect(all).toMatchObject({ code: 0, out: expect.stringContaining('No findings') })
  expect(exceptions.code).toBe(0)
  expect(exceptions.out).toContain('site/app/layout.tsx')
}, 60_000)

test('ends with 2 when asked for something it does not have', async () => {
  expect(await run('chekc')).toMatchObject({ code: 2, out: expect.stringContaining('no command "chekc"') })
  expect((await run('check', 'nowhere')).code).toBe(2)
})
