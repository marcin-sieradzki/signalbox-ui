// Copies what the registry built into the site: the files the CLI installs from, the Markdown pages,
// llms.txt, and a list of the examples to show live.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { Docs } from '../../registry/docs/markdown.ts'

const site = join(import.meta.dirname, '..')
const built = join(site, '../registry/dist')
const docs = JSON.parse(await readFile(join(built, 'docs/docs.json'), 'utf8')) as Docs[]

for (const folder of ['public/r', 'public/docs', 'generated']) {
  await rm(join(site, folder), { recursive: true, force: true })
  await mkdir(join(site, folder), { recursive: true })
}
// The first letter too: `switch` alone is a word of the language.
const variable = (name: string) => name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase())
await Promise.all([
  cp(join(built, 'r'), join(site, 'public/r'), { recursive: true }),
  cp(join(built, 'llms.txt'), join(site, 'public/llms.txt')),
  ...docs.map(({ name }) => cp(join(built, `docs/${name}.md`), join(site, `public/docs/${name}.md`))),
  cp(join(built, 'docs/docs.json'), join(site, 'generated/docs.json')),
  writeFile(
    join(site, 'generated/examples.ts'),
    `${docs.map(({ name }) => `import * as ${variable(name)} from '../../registry/${name}/example'`).join('\n')}

export const examples = { ${docs.map(({ name }) => `'${name}': ${variable(name)}`).join(', ')} }
`,
  ),
])
