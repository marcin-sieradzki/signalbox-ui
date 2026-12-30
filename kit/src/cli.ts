#!/usr/bin/env node
import { glob, readFile, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

import { checkFile } from './check/check.ts'
import { rules, type Exception, type Finding } from './check/finding.ts'

const help = `signalbox-ui check [folders]

Reads an app's code and says where it breaks a rule of Signalbox UI. Ends with 1 when it finds something.

  --strict      Also only allow our own values. Or set "signalbox": { "strict": true } in package.json.
                "skip" there lists folders to leave out: "skip": ["src/legacy"].
  --exceptions  List every place where a rule is switched off, with its reason.
  --json        Print the result as JSON.

Rules:
${Object.entries(rules)
  .map(([name, what]) => `  ${name.padEnd(17)} ${what}`)
  .join('\n')}

Switch a rule off for one line, with a reason, in a comment on the line above:
  signalbox-ignore plain-control: the reason
`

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

async function check(folders: string[], options: { strict?: boolean; exceptions?: boolean; json?: boolean }) {
  const settings = await readFile('package.json', 'utf8').then(
    (text) => JSON.parse(text) as { signalbox?: { strict?: boolean; skip?: string[] } },
    () => undefined,
  )
  const strict = options.strict ?? settings?.signalbox?.strict ?? false
  const findings: Finding[] = []
  const exceptions: Exception[] = []
  let count = 0
  for (const folder of folders.length ? folders : ['.']) {
    const from = resolve(folder)
    // A folder asked for by name is always read.
    const skip = (settings?.signalbox?.skip ?? [])
      .map((path) => resolve(path))
      .filter((path) => !(from + sep).startsWith(path + sep))
    for await (const file of filesIn(from, skip)) {
      const report = checkFile(relative(process.cwd(), file), await readFile(file, 'utf8'), { strict })
      findings.push(...report.findings)
      exceptions.push(...report.exceptions)
      count += 1
    }
  }

  if (options.json) console.log(JSON.stringify({ files: count, findings, exceptions }, null, 2))
  else if (options.exceptions) {
    for (const { file, line, rule, reason } of exceptions) console.log(`${file}:${line}  ${rule}\n  ${reason}`)
    console.log(`${exceptions.length} exceptions in ${count} files`)
    return 0
  } else {
    for (const { file, line, rule, message } of findings) console.log(`${file}:${line}  ${rule}\n  ${message}`)
    console.log(`${findings.length || 'No'} ${findings.length === 1 ? 'finding' : 'findings'} in ${count} files`)
  }
  return findings.length ? 1 : 0
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      strict: { type: 'boolean' },
      exceptions: { type: 'boolean' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  const [command, ...folders] = positionals
  if (values.help || !command) console.log(help)
  else if (command !== 'check') throw new Error(`There is no command "${command}". Try \`signalbox-ui --help\`.`)
  else process.exitCode = await check(folders, values)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 2
}
