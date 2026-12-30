// Turns every registry/<name>/entry.ts into the file the shadcn CLI installs from.
//   node scripts/build.ts [--url https://…/r] [--out folder]
import { glob, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { registryItemSchema, registrySchema } from 'shadcn/schema'

import type { Entry } from './entry-type.ts'

const root = resolve(import.meta.dirname, '..')
const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://signalbox.marcinsieradzki.com/r' },
    out: { type: 'string', default: join(root, 'dist') },
  },
})

const items = []
for (const path of (await Array.fromAsync(glob('*/entry.ts', { cwd: root }))).sort()) {
  const { default: entry } = (await import(join(root, path))) as { default: Entry }
  const { needs = [], files, ...rest } = entry
  items.push(
    registryItemSchema.parse({
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      ...rest,
      registryDependencies: needs.map((name) => `${values.url}/${name}.json`),
      files: await Promise.all(
        files.map(async (file) => ({
          ...file,
          path: join(entry.name, file.path),
          content: await readFile(join(root, dirname(path), file.path), 'utf8'),
        })),
      ),
    }),
  )
}

const index = registrySchema.parse({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'signalbox',
  homepage: 'https://signalbox.marcinsieradzki.com',
  items: items.map((item) => ({
    ...item,
    files: item.files?.map((file) => ({ path: file.path, type: file.type, target: file.target })),
  })),
})

const write = (name: string, body: unknown) =>
  writeFile(join(values.out, `${name}.json`), `${JSON.stringify(body, null, 2)}\n`)

await rm(values.out, { recursive: true, force: true })
await mkdir(values.out, { recursive: true })
await Promise.all([write('registry', index), ...items.map((item) => write(item.name, item))])
console.log(`Built ${items.map((item) => item.name).join(', ')}`)
