// Makes the app a coding agent starts from. All three groups get the same components and the same brief; what
// differs is only what tells the agent how to use them.
import { cp, glob, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { everything, root, run, serveRegistry } from '../registry/scripts/served.ts'
import type { Screen } from './score.ts'

export const groups = {
  components: 'Only the components, without their rules.',
  kit: 'The agent kit too: rules, skill, Misuse check and MCP server.',
  strict: 'The agent kit, with Strict mode on.',
} as const
export type Group = keyof typeof groups

/** An app with everything installed, that the others are copied from. */
export async function makeBase(folder: string) {
  const app = join(folder, 'base')
  await cp(join(root, 'evals/template'), app, { recursive: true })
  await run('npm', ['run', 'build', '-w', 'registry'], { cwd: root })
  await run('npm', ['run', 'build', '-w', 'kit'], { cwd: root })
  const { stdout } = await run('npm', ['pack', '-w', 'kit', '--json', '--pack-destination', folder], { cwd: root })
  const [packed] = Object.values(JSON.parse(stdout) as Record<string, { filename: string }>)
  await run('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: app })
  // The kit isn't on npm yet, so it comes from the file npm would get.
  await run('npm', ['install', '-D', '--no-audit', '--no-fund', join(folder, packed!.filename)], { cwd: app })
  const registry = await serveRegistry(join(folder, 'served'))
  try {
    await registry.add(app, everything)
  } finally {
    registry.close()
  }
  // The skill names the address its components come from. That is the site's, not this computer's.
  for await (const file of glob('.{agents,claude}/**/*.md', { cwd: app })) {
    const text = await readFile(join(app, file), 'utf8')
    await writeFile(join(app, file), text.replaceAll(registry.url, 'https://signalbox.marcinsieradzki.com'))
  }
  return app
}

export async function makeApp(base: string, to: string, group: Group) {
  await cp(base, to, { recursive: true, verbatimSymlinks: true })
  const settings = JSON.parse(await readFile(join(to, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>
    devDependencies: Record<string, string>
    signalbox?: { strict: boolean }
  }
  if (group === 'components') {
    for await (const file of glob('src/**/*.rules.md', { cwd: to })) await rm(join(to, file))
    for (const folder of ['.claude', '.agents', 'node_modules/signalbox-ui', 'node_modules/.bin/signalbox-ui'])
      await rm(join(to, folder), { recursive: true, force: true })
    delete settings.devDependencies['signalbox-ui']
  } else {
    settings.scripts.misuse = 'signalbox-ui check src'
    if (group === 'strict') settings.signalbox = { strict: true }
    const section = await readFile(join(to, '.agents/skills/signalbox-ui/agents-section.md'), 'utf8')
    await writeFile(
      join(to, 'CLAUDE.md'),
      `${section.trim()}\n\n\`npm run misuse\` checks the code against the rules. It passes before you are done.\n`,
    )
  }
  await writeFile(join(to, 'package.json'), `${JSON.stringify(settings, null, 2)}\n`)
  // A first commit, so that what the agent changed can be told apart.
  await writeFile(join(to, '.gitignore'), 'node_modules\ndist\ndist-scored\n')
  const git = (...args: string[]) =>
    run('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.com', ...args], { cwd: to })
  await git('init', '-q')
  await git('add', '-A')
  await git('commit', '-qm', 'The app before the agent')
}

export async function brief(screen: Screen) {
  const read = (file: string) => readFile(join(import.meta.dirname, 'screens', file), 'utf8')
  return `${(await read(`${screen}/brief.md`)).trim()}\n\n${(await read('shared.md')).trim()}\n`
}
