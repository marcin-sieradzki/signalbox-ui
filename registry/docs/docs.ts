import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { Entry } from '../scripts/entry-type.ts'
import type { Docs } from './markdown.ts'
import { readRules } from './rules.ts'
import { readSource } from './source.ts'

const pascal = (name: string) => name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase())

/** Reads the docs of every component, or throws with everything that is wrong with them. */
export async function readDocs(root: string, entries: Entry[], url: string): Promise<Docs[]> {
  const components = entries.filter((entry) => entry.type === 'registry:ui')
  const path = (entry: Entry, file: string) => join(root, entry.name, file)
  const source = readSource(
    join(root, '../tsconfig.json'),
    components.flatMap((entry) => [path(entry, `${entry.name}.tsx`), path(entry, 'example.tsx')]),
  )
  const problems = source.problems()

  const docs = await Promise.all(
    components.map(async (entry) => {
      const read = readRules(await readFile(path(entry, 'rules.md'), 'utf8').catch(() => ''), entry.name)
      problems.push(...read.problems.map((problem) => `${entry.name}/rules.md: ${problem}`))
      if (!entry.aka?.length) problems.push(`${entry.name}: no \`aka\`, so nobody finds it by another name`)
      const props = source.props(path(entry, `${entry.name}.tsx`), pascal(entry.name))
      for (const prop of props) if (!prop.description) problems.push(`${entry.name}: the prop ${prop.name} has no description`)
      const examples = source.examples(path(entry, 'example.tsx'))
      for (const { name, description } of examples) {
        if (!description) problems.push(`${entry.name}: the example ${name} has no description`)
      }
      return {
        name: entry.name,
        title: entry.title,
        group: entry.group ?? 'Other',
        aka: entry.aka ?? [],
        install: `npx shadcn@latest add ${url}/r/${entry.name}.json`,
        rules: read.rules,
        props,
        examples,
      }
    }),
  )
  if (problems.length) throw new Error(`The docs can't be built:\n- ${problems.join('\n- ')}`)
  return docs
}

/** The list of pages an agent starts from. */
export function toLlmsTxt(docs: Docs[], url: string) {
  return `# Signalbox UI

> The agent-first design system, for React and on Vercel's UI SDK. Agents build with it, agents operate it, and people stay in control. Components install as source with the shadcn CLI.

Each component installs with its usage rules beside it. Read those first: they match the version in the app.

## For coding agents

- The skill: \`npx shadcn@latest add ${url}/r/skill.json\`. It works in Claude Code and Codex, and says how to choose a component, how things move and how to write.

## Components

${docs.map(({ name, title, rules }) => `- [${title}](${url}/docs/${name}.md): ${rules.summary}`).join('\n')}
`
}
