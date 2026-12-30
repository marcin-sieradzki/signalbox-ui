import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { Docs } from './markdown.ts'
import { readRules } from './rules.ts'
import { readScreens } from './screens.ts'

/** Codex reads the first folder and Claude Code the second. `~` is the root of the app. */
const homes = ['~/.agents/skills/signalbox-ui', '~/.claude/skills/signalbox-ui']
const ruled = ['patterns.md', 'motion.md', 'copy.md']

/** The skill for coding agents as something to install, with its list of components made from their docs. */
export async function readSkill(folder: string, docs: Docs[], url: string, stamp: string) {
  const read = (name: string) => readFile(join(folder, name), 'utf8')
  const files = new Map<string, string>()
  for (const name of ['SKILL.md', ...ruled, 'agents-section.md']) files.set(name, await read(name))
  files.set('components.md', toComponents(docs, url))

  const shared = ruled.map((name) => ({ name, ...readRules(files.get(name)!, name.replace('.md', ''), ['Which one']) }))
  const problems = shared.flatMap(({ name, problems }) => problems.map((one) => `${name}: ${one}`))
  const ids = [...docs, ...shared].flatMap(({ rules: { dos, donts } }) => [...dos, ...donts].map(({ id }) => id))
  const screens = await readScreens(join(folder, 'screens'), new Set(ids))
  problems.push(...screens.problems)
  files.set('screens.md', screens.text)
  for (const [name, text] of files) {
    for (const [, to] of text.matchAll(/\]\(([\w-]+\.md)\)/g)) {
      if (!files.has(to!)) problems.push(`${name} points to ${to}, which isn't there`)
    }
  }
  const titles = docs.map(({ title }) => title)
  for (const [, use] of files.get('patterns.md')!.matchAll(/^\|[^|]+\| ([^|]+) \|$/gm)) {
    if (!use || use === 'Use' || use.startsWith('---')) continue
    if (![...titles, '`toast`', '`error` on the Field'].some((title) => use.includes(title))) {
      problems.push(`patterns.md: "${use}" is none of our components`)
    }
  }
  if (problems.length) throw new Error(`The skill can't be built:\n- ${problems.join('\n- ')}`)

  return {
    name: 'skill',
    type: 'registry:item' as const,
    title: 'Skill',
    description: 'How coding agents build with Signalbox UI, for Claude Code and Codex.',
    docs: 'Last step: copy .agents/skills/signalbox-ui/agents-section.md into your AGENTS.md or CLAUDE.md, so that agents find the skill.',
    files: homes.flatMap((home) =>
      [...files].map(([name, text]) => ({
        path: `skill/${name}`,
        type: 'registry:file' as const,
        target: `${home}/${name}`,
        content: name === 'components.md' ? text + stamp : text,
      })),
    ),
  }
}

function toComponents(docs: Docs[], url: string) {
  const groups = [...new Set(docs.map(({ group }) => group))]
  return `# Components

Install one with \`npx shadcn@latest add ${url}/r/<name>.json\`. What it needs comes with it. Once it is installed, read its rules in the app.

${groups
  .map(
    (group) => `## ${group}

${docs
  .filter((one) => one.group === group)
  .map(({ name, title, rules, aka }) => `- **${title}** (\`${name}\`): ${rules.summary} Also: ${aka.join(', ')}.`)
  .join('\n')}`,
  )
  .join('\n\n')}
`
}
