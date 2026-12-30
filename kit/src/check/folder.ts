import { glob, readFile, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'

import { checkFile } from './check.ts'
import type { Exception, Finding } from './finding.ts'

const skipped = new Set(['node_modules', 'dist', 'build', 'out', 'coverage'])

const isFile = async (path: string) => (await stat(path)).isFile()

async function* filesIn(path: string, skip: string[]): AsyncGenerator<string> {
  if (await isFile(path)) return yield path
  const exclude = (name: string) => {
    const last = name.split(/[\\/]/).at(-1) ?? ''
    return skipped.has(last) || (last.startsWith('.') && last.length > 1)
  }
  for await (const name of glob('**/*.{ts,tsx,js,jsx,css}', { cwd: path, exclude })) {
    const file = join(path, name)
    // A folder can be called button.test.tsx too: that's where Vitest keeps pictures.
    if (!/\.d\.ts$|\.min\./.test(name) && !skip.some((folder) => file.startsWith(folder + sep)) && (await isFile(file)))
      yield file
  }
}

export type FolderReport = { files: number; findings: Finding[]; exceptions: Exception[] }

/** Checks every file in the folders. `strict` and the folders to skip come from package.json unless given. */
export async function checkFolders(
  folders: string[],
  options: { strict?: boolean } = {},
  root = process.cwd(),
): Promise<FolderReport> {
  const settings = await readFile(join(root, 'package.json'), 'utf8').then(
    (text) => JSON.parse(text) as { signalbox?: { strict?: boolean; skip?: string[] } },
    () => undefined,
  )
  const strict = options.strict ?? settings?.signalbox?.strict ?? false
  const report: FolderReport = { files: 0, findings: [], exceptions: [] }
  for (const folder of folders.length ? folders : ['.']) {
    const from = resolve(root, folder)
    // A folder asked for by name is always read.
    const skip = (settings?.signalbox?.skip ?? [])
      .map((path) => resolve(root, path))
      .filter((path) => !(from + sep).startsWith(path + sep))
    for await (const file of filesIn(from, skip)) {
      const { findings, exceptions } = checkFile(relative(root, file), await readFile(file, 'utf8'), { strict })
      report.findings.push(...findings)
      report.exceptions.push(...exceptions)
      report.files += 1
    }
  }
  return report
}
