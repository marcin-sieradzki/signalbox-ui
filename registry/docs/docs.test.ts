import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import button from '../button/entry.ts'
import { readDocs, toLlmsTxt } from './docs.ts'
import { toMarkdown, type Docs } from './markdown.ts'

const root = resolve(import.meta.dirname, '../..')
const url = 'https://signalbox.example'
let copy: string
let docs: Docs[]

// Each reading compiles the component with TypeScript, which takes seconds while the browser tests use the same cores.
vi.setConfig({ testTimeout: 60_000 })

// A copy of what the docs are read from, to break without touching the real one.
beforeAll(async () => {
  copy = await mkdtemp(join(root, 'node_modules/.docs-test-'))
  await Promise.all([
    ...['tsconfig.json', 'registry/base', 'registry/button'].map((path) =>
      cp(join(root, path), join(copy, path), { recursive: true }),
    ),
    symlink(join(root, 'node_modules'), join(copy, 'node_modules')),
  ])
  docs = await read()
}, 60_000)
afterAll(() => rm(copy, { recursive: true, force: true }))

const read = () => readDocs(join(copy, 'registry'), [button], url)

async function broken(file: string, from: string, to: string) {
  const path = join(copy, 'registry/button', file)
  const before = await readFile(path, 'utf8')
  expect(before).toContain(from)
  await writeFile(path, before.replace(from, to))
  try {
    return await read().then(() => 'built', String)
  } finally {
    await writeFile(path, before)
  }
}

test('props come from the types, ours first and without what every element takes', () => {
  const [page] = docs
  expect(page?.props[0]).toMatchObject({ name: 'kind', type: "'action' | 'strong' | 'line'", default: 'line' })
  const names = page?.props.map(({ name }) => name)
  expect(names).toContain('pendingAnnouncement')
  expect(names).not.toContain('onMouseEnter')
  expect(names).not.toContain('style')
})

test('the Markdown page and llms.txt say the same as the page', () => {
  const markdown = toMarkdown(docs[0]!)
  expect(markdown).toContain(`npx shadcn@latest add ${url}/r/button.json`)
  expect(markdown).toContain('<Button kind="action">Approve</Button>')
  expect(markdown).toContain('| `kind` | `\'action\' \\| \'strong\' \\| \'line\'` | `line` |')
  expect(toLlmsTxt(docs, url)).toContain(`- [Button](${url}/docs/button.md): Runs an action`)
})

test('stops on an example that does not compile', async () => {
  expect(await broken('example.tsx', 'kind="strong"', 'kind="loud"')).toMatch(/example\.tsx:\d+ Type '"loud"' is not/)
})

test('stops on a rule with no reason', async () => {
  expect(await broken('rules.md', '  Why: The button then waits', '  The button then waits')).toMatch(/has no reason/)
})
