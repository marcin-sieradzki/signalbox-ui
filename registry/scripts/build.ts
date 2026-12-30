// Turns every registry/<name>/entry.ts into the file the shadcn CLI installs from (r/), and its rules,
// types and examples into docs: data for the site, the same as Markdown, and llms.txt.
//   node scripts/build.ts [--url https://…] [--out folder]
import { glob, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { registryItemSchema, registrySchema } from 'shadcn/schema'

import { readDocs, toLlmsTxt } from '../docs/docs.ts'
import { toMarkdown } from '../docs/markdown.ts'
import { readSkill } from '../docs/skill.ts'
import type { Entry } from './entry-type.ts'

const root = resolve(import.meta.dirname, '..')
const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://signalbox.marcinsieradzki.com' },
    out: { type: 'string', default: join(root, 'dist') },
  },
})

const { version } = JSON.parse(await readFile(join(root, '../kit/package.json'), 'utf8')) as { version: string }

const stamp = `\n<!-- Signalbox UI ${version} -->\n`
const items = []
const entries: Entry[] = []
for (const path of (await Array.fromAsync(glob('*/entry.ts', { cwd: root }))).sort()) {
  const { default: entry } = (await import(join(root, path))) as { default: Entry }
  entries.push(entry)
  const { needs = [], group, aka, ...rest } = entry
  // The rules sit beside the component, so an app always has the ones for the version it installed. The last
  // line says which one that is, for the MCP server.
  const rules = { path: 'rules.md', type: 'registry:file', target: `@ui/${entry.name}.rules.md` } as const
  const files = entry.type === 'registry:ui' ? [...entry.files, rules] : entry.files
  items.push(
    registryItemSchema.parse({
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      ...rest,
      registryDependencies: needs.map((name) => `${values.url}/r/${name}.json`),
      files: await Promise.all(
        files.map(async (file) => ({
          ...file,
          path: join(entry.name, file.path),
          content: (await readFile(join(root, dirname(path), file.path), 'utf8')) + (file === rules ? stamp : ''),
        })),
      ),
    }),
  )
}

const docs = await readDocs(root, entries, values.url)
items.push(
  registryItemSchema.parse({
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...(await readSkill(join(root, 'skill'), docs, values.url, stamp)),
  }),
)

const index = registrySchema.parse({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'signalbox',
  homepage: 'https://signalbox.marcinsieradzki.com',
  items: items.map((item) => ({
    ...item,
    files: item.files?.map((file) => ({ path: file.path, type: file.type, target: file.target })),
  })),
})

const json = (body: unknown) => `${JSON.stringify(body, null, 2)}\n`
const output: [path: string, content: string][] = [
  ['r/registry.json', json(index)],
  ...items.map((item): [string, string] => [`r/${item.name}.json`, json(item)]),
  ['docs/docs.json', json(docs)],
  ...docs.map((page): [string, string] => [`docs/${page.name}.md`, toMarkdown(page)]),
  ['llms.txt', toLlmsTxt(docs, values.url)],
]
for (const folder of ['r', 'docs']) {
  await rm(join(values.out, folder), { recursive: true, force: true })
  await mkdir(join(values.out, folder), { recursive: true })
}
await Promise.all(output.map(([path, content]) => writeFile(join(values.out, path), content)))
console.log(`Built ${items.map((item) => item.name).join(', ')}`)
