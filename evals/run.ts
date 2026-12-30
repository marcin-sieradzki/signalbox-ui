// Lets a coding agent build the screens, and scores what it made. Costs money or a plan's usage, so it runs only on
// Marcin's computer and only when he has agreed to the number of runs.
//   node evals/run.ts --screens members --groups components,kit,strict --repeats 1
// A result that is already there is left alone, so the same command goes on where it stopped.
import { spawn } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { parseArgs } from 'node:util'

import { run } from '../registry/scripts/served.ts'
import { brief, groups, makeApp, makeBase, type Group } from './apps.ts'
import { readOpened } from './opened.ts'
import { score, screens, type Screen } from './score.ts'

const { values } = parseArgs({
  options: {
    screens: { type: 'string', default: screens.join(',') },
    groups: { type: 'string', default: Object.keys(groups).join(',') },
    repeats: { type: 'string', default: '3' },
    model: { type: 'string', default: 'claude-sonnet-5-6' },
    effort: { type: 'string', default: 'medium' },
    /** The most one run may use, in dollars at API prices. A run that reaches it counts as it stands. */
    limit: { type: 'string', default: '5' },
    out: { type: 'string', default: join(import.meta.dirname, 'results') },
    /** Makes the apps and prints what would run, without starting an agent. */
    dry: { type: 'boolean', default: false },
  },
})

const chosen = <T extends string>(given: string, all: readonly T[]) =>
  given.split(',').map((name) => {
    const found = all.find((one) => one === name)
    if (!found) throw new Error(`There is no "${name}". Choose from ${all.join(', ')}.`)
    return found
  })

type Used = {
  is_error: boolean
  subtype: string
  result?: string
  num_turns: number
  duration_ms: number
  total_cost_usd: number
  usage: {
    input_tokens: number
    output_tokens: number
    cache_read_input_tokens: number
    cache_creation_input_tokens: number
  }
}

const exists = (path: string) =>
  stat(path).then(
    () => true,
    () => false,
  )

/** One session of Claude Code in the app, with none of the owner's own settings, skills, memory or servers. */
function agent(app: string, prompt: string, group: Group) {
  const servers = { mcpServers: { 'signalbox-ui': { command: 'npx', args: ['signalbox-ui', 'mcp'] } } }
  const args = [
    '--print',
    '--output-format=stream-json',
    '--verbose',
    `--model=${values.model}`,
    `--effort=${values.effort}`,
    `--max-budget-usd=${values.limit}`,
    '--setting-sources=project',
    '--strict-mcp-config',
    ...(group === 'components' ? [] : [`--mcp-config=${JSON.stringify(servers)}`]),
    '--permission-mode=acceptEdits',
    `--allowedTools=Bash(npm run *),Read,Edit,Write,Glob,Grep,Skill${group === 'components' ? '' : ',mcp__signalbox-ui'}`,
    '--no-session-persistence',
  ]
  // A session that starts another tells it so through these. Signing in may use others, which stay.
  const env = {
    ...process.env,
    CLAUDECODE: undefined,
    CLAUDE_CODE_ENTRYPOINT: undefined,
    CLAUDE_CODE_SESSION_ID: undefined,
    // The owner's own plugins and effort, which a session hands on too.
    CLAUDE_CODE_PLUGIN_DIRS: undefined,
    CLAUDE_EFFORT: undefined,
    CLAUDE_CODE_EFFORT_LEVEL: undefined,
  }
  return new Promise<{ used: Used; transcript: string }>((done, failed) => {
    const child = spawn('claude', args, { cwd: app, env, stdio: ['pipe', 'pipe', 'inherit'] })
    let said = ''
    child.stdout.on('data', (part: Buffer) => (said += part))
    child.on('error', failed)
    child.on('close', () => {
      try {
        // One line for each thing that happened. The last says how it ended.
        const lines = said.trim().split('\n')
        const used = JSON.parse(lines.at(-1)!) as Used & { type: string }
        if (used.type !== 'result') throw new Error('No result')
        done({ used, transcript: said })
      } catch {
        failed(new Error(`Claude Code did not end with a result: ${said.slice(-500)}`))
      }
    })
    child.stdin.end(prompt)
  })
}

/** Keeps the code the agent wrote or changed, and what it took away. */
async function keepCode(app: string, to: string) {
  await run('git', ['add', '-A'], { cwd: app })
  const { stdout } = await run('git', ['diff', '--cached', '--name-status', '--no-renames', '-z'], { cwd: app })
  const parts = stdout.split('\0').filter(Boolean)
  const removed: string[] = []
  for (let at = 0; at < parts.length; at += 2) {
    const [how, file] = [parts[at], parts[at + 1]!]
    if (how === 'D') removed.push(file)
    else {
      await mkdir(dirname(join(to, file)), { recursive: true })
      await cp(join(app, file), join(to, file))
    }
  }
  return removed
}

const { stdout: version } = values.dry ? { stdout: 'not started' } : await run('claude', ['--version'])
const { stdout: commit } = await run('git', ['rev-parse', 'HEAD'], { cwd: import.meta.dirname })
const folder = await mkdtemp(join(tmpdir(), 'signalbox-evals-'))
const base = await makeBase(folder)
let spent = 0

for (let repeat = 1; repeat <= Number(values.repeats); repeat += 1) {
  for (const screen of chosen<Screen>(values.screens, screens)) {
    for (const group of chosen<Group>(values.groups, Object.keys(groups) as Group[])) {
      const name = `${screen}-${group}-${repeat}`
      const to = join(values.out, values.model, name)
      if (await exists(join(to, 'result.json'))) {
        console.log(`${name}: done before`)
        continue
      }
      const app = join(folder, name)
      await makeApp(base, app, group)
      const prompt = await brief(screen)
      if (values.dry) {
        console.log(`${name}: ready in ${app}`)
        continue
      }
      const { used, transcript } = await agent(app, prompt, group)
      // Out of usage, signed out or offline says nothing about the design system. Stop, and keep nothing.
      if (used.is_error && used.subtype !== 'error_max_budget_usd')
        throw new Error(`${name}: Claude Code stopped with ${used.subtype}. ${used.result ?? ''}`)
      await rm(to, { recursive: true, force: true })
      await mkdir(to, { recursive: true })
      await writeFile(join(to, 'prompt.md'), prompt)
      // Shows what the agent opened. It holds this computer's paths, so Git leaves it out.
      await writeFile(join(to, 'transcript.jsonl'), transcript)
      const removed = await keepCode(app, join(to, 'code'))
      const scored = await score(app, screen, to)
      spent += used.total_cost_usd
      const result = {
        screen,
        group,
        repeat,
        model: values.model,
        effort: values.effort,
        agent: `Claude Code ${version.trim()}`,
        date: new Date().toISOString().slice(0, 10),
        commit: commit.trim(),
        used: {
          reachedLimit: used.subtype === 'error_max_budget_usd',
          turns: used.num_turns,
          seconds: Math.round(used.duration_ms / 1000),
          dollarsAtApiPrices: used.total_cost_usd,
          tokens: {
            input: used.usage.input_tokens,
            cacheWritten: used.usage.cache_creation_input_tokens,
            cacheRead: used.usage.cache_read_input_tokens,
            output: used.usage.output_tokens,
          },
        },
        opened: readOpened(transcript),
        removed,
        ...scored,
      }
      await writeFile(join(to, 'result.json'), `${JSON.stringify(result, null, 2)}\n`)
      const done = scored.tasks.filter((task) => task.done).length
      console.log(
        `${name}: ${scored.builds ? `builds, ${done} of ${scored.tasks.length} tasks` : 'does not build'}, ` +
          `${scored.misuse.length} misuse, ${scored.accessibility.length} accessibility, ` +
          `skill ${result.opened.skill ? `opened in reply ${result.opened.skill}` : 'not opened'}, ` +
          `${used.num_turns} turns, ${result.used.seconds} s, $${used.total_cost_usd.toFixed(2)}`,
      )
    }
  }
}
console.log(`Used $${spent.toFixed(2)} at API prices`)
if (!values.dry) await rm(folder, { recursive: true, force: true })
