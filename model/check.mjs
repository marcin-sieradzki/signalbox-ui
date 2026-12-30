// Checks the model of a Run, then takes each guard away in turn and expects the rule behind it to
// break. A guard that can go without breaking a rule means a rule is missing.
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Each guard in the model, and the rules that may break first without it. */
const GUARDS = {
  'names-its-way': ['aRerouteChangesTheWay'],
  'not-while-running': ['oneWayOnly'],
  'not-after-done': ['oneWayOnly'],
  'not-onto-failed': ['neverOntoAFailedWay'],
  'new-ask-needs-new-approve': ['nothingStartsUnapproved'],
  'hold-stops-start': ['holdStopsTheNextStop'],
  'approve-before-start': ['nothingStartsUnapproved'],
  'agent-may-only-hold': ['nothingStartsUnapproved', 'onlyItsOwnReleaseEndsAHold', 'onlyAPersonReroutes'],
  'approve-names-its-ask': ['nothingStartsUnapproved'],
  'release-names-its-hold': ['onlyItsOwnReleaseEndsAHold'],
  'reroute-drops-approve': ['nothingStartsUnapproved'],
}

const here = dirname(fileURLToPath(import.meta.url))
const source = await readFile(join(here, 'run.tla.ts'), 'utf8')
const marked = [...source.matchAll(/\/\/ guard: ([\w-]+)$/gm)].map((m) => m[1])
const unlisted = [...marked.filter((g) => !GUARDS[g]), ...Object.keys(GUARDS).filter((g) => !marked.includes(g))]
if (unlisted.length) throw new Error(`Guards named in only one of run.tla.ts and check.mjs: ${unlisted.join(', ')}`)

const pkg = createRequire(import.meta.url).resolve('tla/package.json')
const { bin } = JSON.parse(await readFile(pkg, 'utf8'))
const tla = join(dirname(pkg), typeof bin === 'string' ? bin : bin.tla)
const scratch = await mkdtemp(join(here, '.check-'))

const check = async (name, text) => {
  const file = join(scratch, `${name}.tla.ts`)
  await writeFile(file, text)
  let out = ''
  const child = spawn(process.execPath, [tla, file, '-noTE'], { cwd: scratch })
  child.stdout.on('data', (d) => (out += d))
  child.stderr.on('data', (d) => (out += d))
  const code = await new Promise((done) => child.on('close', done))
  return { code, out, broke: out.match(/(?:Invariant|property) (\w+) (?:is|was) violated/)?.[1] }
}

const jobs = [
  async () => {
    const { code, out } = await check('run', source)
    const passed = code === 0 && out.includes('No error has been found') && !/tla-ts calls no/.test(out)
    console.log(passed ? `ok    every rule holds (${out.match(/([\d,]+) distinct states found, 0/)?.[1]} states)` : out)
    return passed
  },
  ...marked.map((guard) => async () => {
    const line = new RegExp(`^.*// guard: ${guard}$`, 'm')
    const { broke, out } = await check(guard, source.replace(line, ''))
    const passed = GUARDS[guard].includes(broke)
    console.log(passed ? `ok    without ${guard}, ${broke} breaks` : `FAIL  without ${guard}: ${broke ?? out.slice(-1500)}`)
    return passed
  }),
]

const results = []
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) results.push(await job())
}
try {
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker))
} finally {
  await rm(scratch, { recursive: true, force: true })
}
process.exitCode = results.every(Boolean) ? 0 : 1
