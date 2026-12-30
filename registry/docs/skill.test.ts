import { glob, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

import { beforeAll, expect, test } from 'vitest'

import type { Entry } from '../scripts/entry-type.ts'
import { readDocs } from './docs.ts'
import { readSkill } from './skill.ts'

const registry = resolve(import.meta.dirname, '..')
let names: string[]
let files: Map<string, string>
beforeAll(async () => {
  const paths = await Array.fromAsync(glob('*/entry.ts', { cwd: registry }))
  const entries = await Promise.all(
    paths.map(async (path) => ((await import(join(registry, path))) as { default: Entry }).default),
  )
  names = entries.filter(({ type }) => type === 'registry:ui').map(({ name }) => name)
  const skill = await readSkill(join(registry, 'skill'), await readDocs(registry, entries, 'https://signalbox.example'), 'https://signalbox.example', '')
  files = new Map(skill.files.map(({ target, content }) => [target, content]))
}, 60_000)

const homes = ['~/.agents/skills/signalbox-ui', '~/.claude/skills/signalbox-ui']

test('every component is reached from the skill', () => {
  for (const home of homes) {
    expect(files.get(`${home}/SKILL.md`)).toContain('](components.md)')
    const listed = [...files.get(`${home}/components.md`)!.matchAll(/^- \*\*.+?\*\* \(`(.+?)`\): \S/gm)].map(([, name]) => name)
    expect(listed.sort()).toEqual(names.sort())
  }
})

test('each file of the skill is named where an agent starts', () => {
  const start = files.get(`${homes[0]}/SKILL.md`)!
  for (const name of ['patterns.md', 'motion.md', 'copy.md', 'components.md', 'screens.md']) expect(start).toContain(`](${name})`)
  expect(start).toMatch(/^---\nname: signalbox-ui\ndescription: .{40,400}\n---\n/)
})

test('the part for AGENTS.md is short, and points to a file that is installed', async () => {
  const section = await readFile(join(registry, 'skill/agents-section.md'), 'utf8')
  // An agent reads it on every turn, so it only says when to open the skill.
  expect(section.length).toBeLessThan(650)
  const [, path] = /`(\.agents\/\S+)`/.exec(section) ?? []
  expect(files.has(`~/${path}`)).toBe(true)
})
