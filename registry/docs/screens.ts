import { glob, readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Whole screens built wrong and then right, as one file of the skill. Each mistake names the rule it breaks. */
export async function readScreens(folder: string, ids: Set<string>) {
  const problems: string[] = []
  const parts: string[] = []
  // An approval comes first, because a mistake there costs the most. The others follow by name.
  for (const name of (await Array.fromAsync(glob('*', { cwd: folder }))).sort()) {
    const read = async (file: string) => (await readFile(join(folder, name, file), 'utf8')).trim()
    const [text, before, after] = await Promise.all([read('mistakes.md'), read('before.tsx'), read('after.tsx')])
    const [, title, intro, mistakes] = /^# (.+)\n\n(.+)\n\n((?:- .+\n?)+)$/.exec(text) ?? []
    if (!title || !mistakes) {
      problems.push(`screens/${name}/mistakes.md needs a title, one line and a list`)
      continue
    }
    for (const line of mistakes.split('\n')) {
      const id = /^- `([^`]+)`: ./.exec(line)?.[1]
      if (!id || !ids.has(id)) problems.push(`screens/${name}/mistakes.md: "${line}" doesn't start with the Id of a rule`)
    }
    const code = (source: string) => `\`\`\`tsx\n${source}\n\`\`\``
    parts.push(
      `## ${title}\n\n${intro}\n\n### Wrong\n\n${code(before)}\n\n### What is wrong\n\n${mistakes}\n\n### Right\n\n${code(after)}`,
    )
  }
  const text = `# Whole screens, wrong and right

The mistakes are ones that a build and a quick look don't show. Compare your screen with the list under the one closest to it.

${parts.join('\n\n')}
`
  return { text, problems }
}
