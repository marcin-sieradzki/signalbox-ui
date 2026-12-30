import { glob, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export type Installed = { name: string; version: string; rules: string }

/** The components an app has, by the rules that were installed beside each. Their last line has the version. */
export async function readInstalled(app: string): Promise<Installed[]> {
  const exclude = (path: string) => /(?:^|[\\/])(?:node_modules|dist|build|out|\.[^\\/.][^\\/]*)$/.test(path)
  const found: Installed[] = []
  for await (const rules of glob('**/*.rules.md', { cwd: app, exclude })) {
    const version = /<!-- Signalbox UI (\S+) -->\s*$/.exec(await readFile(join(app, rules), 'utf8'))?.[1]
    const name = rules.split(/[\\/]/).at(-1)!.replace('.rules.md', '')
    if (version) found.push({ name, version, rules: rules.replaceAll('\\', '/') })
  }
  return found.sort((a, b) => a.name.localeCompare(b.name))
}
