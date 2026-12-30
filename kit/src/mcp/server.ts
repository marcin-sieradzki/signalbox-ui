import { isAbsolute, relative, resolve } from 'node:path'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { toMarkdown, type Docs } from '../../../registry/docs/markdown.ts'
import { checkFolders } from '../check/folder.ts'
import { find } from './find.ts'
import { readInstalled, type Installed } from './installed.ts'

/** The most characters each tool answers with. An agent pays for every one of them. */
export const caps = { find_component: 5000, read_component: 8000, check: 5000 }

/** Cuts at the end of a line and says what to do about the rest. The result is never longer than `most`. */
export function cap(text: string, most: number, rest: string) {
  if (text.length <= most) return text
  const end = `\n\n[Cut here. ${rest}]`
  const kept = text.slice(0, most - end.length)
  return kept.slice(0, Math.max(kept.lastIndexOf('\n'), 0)) + end
}

const readOnly = { readOnlyHint: true, openWorldHint: false }

export type ServerOptions = { docs: Docs[]; version: string; app: string }

/** The MCP server. Everything it says comes from `docs`, so a new component needs no change here. */
export function createServer({ docs, version, app }: ServerOptions) {
  const server = new McpServer(
    { name: 'signalbox-ui', version },
    {
      instructions:
        'Signalbox UI is an agent-first React design system: people and agents work the same controls. Before you build a piece of interface, call find_component with the need, then read_component before you use one. Run check when you are done. To install, use the command read_component gives.',
    },
  )
  const answer = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], isError })
  const others = (installed: Installed[]) => installed.filter((one) => one.version !== version)

  server.registerTool(
    'find_component',
    {
      title: 'Find a component',
      description:
        'Finds the Signalbox UI component for a need. Gives the closest by words first, then a line about each of the others, because the right one can be among those.',
      inputSchema: { need: z.string().min(2).max(300).describe('What a person has to see or do, in plain words.') },
      annotations: readOnly,
    },
    async ({ need }) => {
      const found = find(docs, need).slice(0, 3)
      const old = others(await readInstalled(app))
      const about = [
        `Signalbox UI ${version}.`,
        old.length &&
          `Careful: this app has another version of ${old.length === 1 ? old[0]!.name : `${old.length} components`}. read_component says which rules to follow.`,
      ]
      const likely = found.map(
        ({ name, rules }) => `${name}: ${rules.summary}\n${rules.useFor.map((use) => `- ${use}`).join('\n')}`,
      )
      // Words alone often miss: "ask again before it is gone" shares none with Alert Dialog. The agent that
      // asks understands them, so it gets a line about every other component to judge by.
      const rest = docs.filter((page) => !found.includes(page)).map(({ name, rules }) => `${name}: ${rules.summary}`)
      const parts = [
        about.filter(Boolean).join(' '),
        found.length ? '## Closest by its words' : 'No component fits these words. Pick by what each is for.',
        ...likely,
        `## ${found.length ? 'All others' : 'All components'}\n\n${rest.join('\n')}`,
        'If none of them fits, tell the person instead of building one that looks as if it belongs.',
      ]
      return answer(cap(parts.join('\n\n'), caps.find_component, 'Say the need in other words to see others.'))
    },
  )

  server.registerTool(
    'read_component',
    {
      title: 'Read a component',
      description:
        'Gives one component: how to install it, when to use it, its rules, its props and an example. Ask for another example by name.',
      inputSchema: {
        name: z.string().max(60).describe('The name from find_component, such as "alert-dialog".'),
        example: z.string().max(60).optional().describe('The name of one example, to read only that.'),
      },
      annotations: readOnly,
    },
    async ({ name, example }) => {
      const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')
      const page = docs.find((one) => plain(one.name) === plain(name))
      if (!page) {
        const near = find(docs, name.replaceAll('-', ' ')).slice(0, 3)
        const hint = near.length
          ? `Did you mean ${near.map((one) => one.name).join(', ')}?`
          : 'Call find_component first.'
        return answer(`Signalbox UI ${version} has no component "${name}". ${hint}`, true)
      }
      const has = (await readInstalled(app)).find((one) => one.name === page.name)
      const about =
        has === undefined
          ? `Signalbox UI ${version}. This app does not have ${page.title} yet.`
          : has.version === version
            ? `Signalbox UI ${version}, the same as in this app.`
            : `Careful: this describes Signalbox UI ${version}, and this app has ${page.title} from ${has.version}. For the one in the app, follow ${has.rules} and read its source.`

      const [first, ...more] = page.examples
      if (example !== undefined) {
        const one = page.examples.find((each) => plain(each.name) === plain(example))
        const names = page.examples.map((each) => each.name).join(', ')
        if (!one) return answer(`${page.title} has no example "${example}". It has: ${names}.`, true)
        const text = `${about}\n\n# ${page.title}: ${one.title}\n\n${one.description}\n\n\`\`\`tsx\n${one.code}\n\`\`\``
        return answer(cap(text, caps.read_component, 'The example goes on in the docs on the site.'))
      }
      const list = more.map((each) => `- ${each.name}: ${each.description}`).join('\n')
      const text = [
        about,
        toMarkdown({ ...page, examples: first ? [first] : [] }).trim(),
        more.length && `## More examples\n\nCall read_component again with \`example\`.\n\n${list}`,
      ]
      return answer(
        cap(text.filter(Boolean).join('\n\n'), caps.read_component, 'Ask for one example by name for less.'),
      )
    },
  )

  server.registerTool(
    'check',
    {
      title: 'Check for misuse',
      description:
        "Reads this app's code and says where it breaks a rule of Signalbox UI, with the file, the line and what to use instead. It changes nothing.",
      inputSchema: {
        folder: z.string().max(300).default('.').describe('A folder or file in this app, such as "src".'),
        strict: z
          .boolean()
          .optional()
          .describe("Also only allow our own values. Off unless the app's package.json turns it on."),
      },
      annotations: readOnly,
    },
    async ({ folder, strict }) => {
      const path = relative(app, resolve(app, folder))
      if (/^\.\.(?:[\\/]|$)/.test(path) || isAbsolute(path)) return answer('That folder is outside this app.', true)
      try {
        const { files, findings } = await checkFolders([path || '.'], { strict }, app)
        const count = `${findings.length || 'No'} ${findings.length === 1 ? 'finding' : 'findings'} in ${files} files (Signalbox UI ${version}).`
        const list = findings.map(({ file, line, rule, message }) => `${file}:${line}  ${rule}\n  ${message}`)
        return answer(
          cap([count, ...list].join('\n'), caps.check, 'Put these right and check again, or check a smaller folder.'),
        )
      } catch (error) {
        return answer(error instanceof Error ? error.message : String(error), true)
      }
    },
  )
  return server
}
