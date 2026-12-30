import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { Entry } from '../scripts/entry-type.ts'
import { readRules, type Rules } from './rules.ts'
import { readSource, type Example, type Prop } from './source.ts'

/** All a docs page needs to know about one component. The site, the Markdown and `llms.txt` come from it. */
export type Docs = { name: string; title: string; group: string; install: string; rules: Rules; props: Prop[]; examples: Example[] }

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
      const read = readRules(await readFile(path(entry, 'rules.md'), 'utf8').catch(() => ''))
      problems.push(...read.problems.map((problem) => `${entry.name}/rules.md: ${problem}`))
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

const cell = (text: string) => text.replaceAll('|', '\\|')

/** The docs page as Markdown, for an agent that reads without a browser. */
export function toMarkdown({ title, install, rules, props, examples }: Docs) {
  return `# ${title}

${rules.summary}

## Install

\`\`\`sh
${install}
\`\`\`

## Use it for

${rules.useFor.map((use) => `- ${use}`).join('\n')}

## Do

${rules.dos.map(({ rule, why }) => `- ${rule}\n  Why: ${why}`).join('\n')}

## Don't

${rules.donts.map(({ rule, instead, why }) => `- ${rule}\n  Instead: ${instead}\n  Why: ${why}`).join('\n')}

## Stop and say so

${rules.stop}

## Examples

${examples.map(({ title, description, code }) => `### ${title}\n\n${description}\n\n\`\`\`tsx\n${code}\n\`\`\``).join('\n\n')}

## Props

| Prop | Type | Starts as | What it does |
| --- | --- | --- | --- |
${props.map((prop) => `| \`${prop.name}\`${prop.required ? ' (required)' : ''} | \`${cell(prop.type)}\` | ${prop.default && `\`${prop.default}\``} | ${cell(prop.description)} |`).join('\n')}
`
}

/** The list of pages an agent starts from. */
export function toLlmsTxt(docs: Docs[], url: string) {
  return `# Signalbox UI

> A React design system on Vercel's UI SDK, where people and agents work the same controls. Components install as source with the shadcn CLI.

Each component installs with its usage rules beside it. Read those first: they match the version in the app.

## Components

${docs.map(({ name, title, rules }) => `- [${title}](${url}/docs/${name}.md): ${rules.summary}`).join('\n')}
`
}
