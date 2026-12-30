#!/usr/bin/env node
import { parseArgs } from 'node:util'

import { explained, rules, say, type Rule } from './check/finding.ts'
import { checkFolders } from './check/folder.ts'

const help = `signalbox-ui mcp

Answers a coding agent over MCP: finds the component for a need, reads one, and runs the check below.

signalbox-ui check [folders]

Reads an app's code and says where it breaks a rule of Signalbox UI. Ends with 1 when it finds something.

  --strict      Also only allow our own values. Or set "signalbox": { "strict": true } in package.json.
                "skip" there lists folders to leave out: "skip": ["src/legacy"].
  --exceptions  List every place where a rule is switched off, with its reason.
  --json        Print the result as JSON.

Rules, with the Id of the usage rule that says why:
${Object.entries(rules)
  .map(([name, what]) => `  ${name.padEnd(17)} ${what}${name in explained ? ` ${explained[name as Rule]}` : ''}`)
  .join('\n')}

Switch a rule off for one line, with a reason, in a comment on the line above:
  signalbox-ignore plain-control: the reason
`

async function check(folders: string[], options: { strict?: boolean; exceptions?: boolean; json?: boolean }) {
  const { files: count, findings, exceptions } = await checkFolders(folders, options)
  if (options.json) console.log(JSON.stringify({ files: count, findings, exceptions }, null, 2))
  else if (options.exceptions) {
    for (const { file, line, rule, reason } of exceptions) console.log(`${file}:${line}  ${rule}\n  ${reason}`)
    console.log(`${exceptions.length} exceptions in ${count} files`)
    return 0
  } else {
    for (const finding of findings) console.log(say(finding))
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
  else if (command === 'mcp') await (await import('./mcp/serve.ts')).serve()
  else if (command !== 'check') throw new Error(`There is no command "${command}". Try \`signalbox-ui --help\`.`)
  else process.exitCode = await check(folders, values)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 2
}
