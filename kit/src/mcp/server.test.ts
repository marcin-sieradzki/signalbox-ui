import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import * as fc from 'fast-check'
import { afterEach, beforeAll, expect, test } from 'vitest'

import { find } from './find.ts'
import { cap, caps, createServer } from './server.ts'
import type { Docs } from '../../../registry/docs/markdown.ts'

const root = resolve(import.meta.dirname, '../../..')
let docs: Docs[]
beforeAll(async () => {
  docs = JSON.parse(await readFile(join(root, 'registry/dist/docs/docs.json'), 'utf8')) as Docs[]
})

const folders: string[] = []
afterEach(async () => {
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true })))
})

/** An app with these files, and a way to ask the server about it. */
async function ask(files: Record<string, string> = {}, pages = docs) {
  const app = await mkdtemp(join(tmpdir(), 'signalbox-mcp-'))
  folders.push(app)
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(app, path)), { recursive: true })
    await writeFile(join(app, path), content)
  }
  const [here, there] = InMemoryTransport.createLinkedPair()
  await createServer({ docs: pages, version: '1.2.0', app }).connect(there)
  const client = new Client({ name: 'test', version: '1' })
  await client.connect(here)
  return async (name: keyof typeof caps, args: Record<string, unknown>) => {
    const { content, isError } = await client.callTool({ name, arguments: args })
    const text = (content as { text: string }[]).map((part) => part.text).join('')
    expect(text.length).toBeLessThanOrEqual(caps[name])
    return { text, isError: Boolean(isError) }
  }
}

test.each([
  ['ask before deleting a project', 'alert-dialog'],
  ['a modal to rename a trip', 'dialog'],
  ['show that the settings were saved', 'toast'],
  ['let a human approve what the agent wants to pay', 'approval'],
  ['pause the agent', 'approval'],
  ['show which step the agent is at', 'ring'],
  ['a stepper for a workflow', 'ring'],
  ['several agents running at once on one page', 'board'],
  ['what did the agent do yesterday, a history', 'log'],
  ['chat conversation with streaming replies', 'message-list'],
  ['a prompt box with a send button', 'composer'],
  ['show the chain of thought', 'reasoning-view'],
  ['show a function call in the chat', 'tool-call'],
  ['a dropdown menu with more actions on a row', 'menu'],
  ['cmd+k command palette', 'command'],
  ['turn notifications on or off', 'switch'],
  ['accept the terms in a form', 'checkbox'],
  ['pick one of three plans', 'radio-group'],
  ['toggle between week and month view', 'segmented-control'],
  ['a side panel with details', 'drawer'],
  ['explain an icon button on hover', 'tooltip'],
  ['compare numbers in rows and columns', 'table'],
  ['upload progress in percent', 'progress'],
  ['placeholder while content is loading', 'skeleton'],
  ['the list has nothing in it yet', 'empty-state'],
  ['a banner that says the payment failed', 'alert'],
  ['choose a budget by dragging', 'slider'],
  ['write a long comment', 'textarea'],
  ['type an email address', 'input'],
  ['frequently asked questions that open and close', 'accordion'],
  ['a picture of the user', 'avatar'],
  ['put buttons in a row with even spacing', 'stack'],
  ['photos in three columns', 'grid'],
  ['a submit button', 'button'],
  ['status label next to a name', 'badge'],
  ['a small panel with filters beside a button', 'popover'],
  ['label and error message for a form control', 'field'],
])('"%s" finds %s first', (need, name) => {
  expect(
    find(docs, need)
      .slice(0, 3)
      .map((page) => page.name)[0],
  ).toBe(name)
})

test('every component is found by its own title and by every other name it lists', () => {
  const missed = docs.flatMap((page) =>
    [page.title, ...page.aka]
      .filter((name) => !find(docs, name).slice(0, 4).includes(page))
      .map((name) => `${page.name}: ${name}`),
  )
  expect(missed).toEqual([])
})

test('a new component is found and read with no change to the server', async () => {
  const map: Docs = {
    ...docs[0]!,
    name: 'map',
    title: 'Map',
    aka: ['geography'],
    rules: { ...docs[0]!.rules, summary: 'Places on the earth.' },
  }
  const call = await ask({}, [...docs, map])
  expect((await call('find_component', { need: 'geography of the trip' })).text).toMatch(
    /## Closest by its words\n\nmap: Places on the earth\./,
  )
  expect((await call('read_component', { name: 'Map' })).text).toContain('# Map')
})

test('names every component, whatever is asked, and has room for more', async () => {
  const call = await ask()
  for (const need of ['ask again before it is gone for good', 'a submit button', 'chat']) {
    const { text } = await call('find_component', { need })
    for (const { name, rules } of docs) expect(text).toContain(`${name}: ${rules.summary}`)
    expect(text.length).toBeLessThan(caps.find_component * 0.9)
  }
})

test('says so when nothing fits', async () => {
  const call = await ask()
  expect((await call('find_component', { need: 'qwerty zxcvb' })).text).toContain('No component fits these words')
  const { text, isError } = await call('read_component', { name: 'modal' })
  expect(isError).toBe(true)
  expect(text).toContain('has no component "modal". Did you mean dialog')
})

test('no answer about any component is longer than its cap, and each keeps its rules and props', async () => {
  const call = await ask()
  for (const page of docs) {
    const { text } = await call('read_component', { name: page.name })
    expect(text, page.name).toContain(page.install)
    expect(text, page.name).toContain('## Stop and say so')
    expect(text, page.name).toContain('## Props')
    for (const { name } of page.examples) await call('read_component', { name: page.name, example: name })
  }
})

test('a cut keeps to the cap, whatever the text', () => {
  fc.assert(
    fc.property(fc.string({ maxLength: 400 }), fc.integer({ min: 60, max: 300 }), (text, most) => {
      const short = cap(text, most, 'Ask for less.')
      expect(short.length).toBeLessThanOrEqual(most)
      if (text.length > most) expect(short).toMatch(/\[Cut here\. Ask for less\.\]$/)
      else expect(short).toBe(text)
    }),
  )
})

test('says which version it describes, and warns when the app has another', async () => {
  const rules = (version: string) => `# Rules\n\n<!-- Signalbox UI ${version} -->\n`
  const call = await ask({
    'src/components/ui/button.rules.md': rules('1.1.0'),
    'src/components/ui/card.rules.md': rules('1.2.0'),
    'node_modules/other/toast.rules.md': rules('0.1.0'),
  })
  const button = (await call('read_component', { name: 'button' })).text
  expect(button).toMatch(/^Careful: this describes Signalbox UI 1\.2\.0, and this app has Button from 1\.1\.0\./)
  expect(button).toContain('follow src/components/ui/button.rules.md')
  expect((await call('read_component', { name: 'card' })).text).toMatch(
    /^Signalbox UI 1\.2\.0, the same as in this app\./,
  )
  expect((await call('read_component', { name: 'toast' })).text).toMatch(
    /^Signalbox UI 1\.2\.0\. This app does not have Toast yet\./,
  )
  expect((await call('find_component', { need: 'a submit button' })).text).toMatch(
    /^Signalbox UI 1\.2\.0\. Careful: this app has another version of button\./,
  )
})

test('checks the app, keeps a long list within its cap, and stays inside the app', async () => {
  const call = await ask({
    'src/page.tsx': 'export const Page = () => <button>Go</button>',
    'many/page.tsx': `export const Page = () => <>${'<button>Go</button>\n'.repeat(200)}</>`,
  })
  const one = (await call('check', { folder: 'src' })).text
  expect(one).toMatch(/^1 finding in 1 files/)
  expect(one).toContain('src/page.tsx:1  plain-control')
  const many = (await call('check', { folder: 'many' })).text
  expect(many).toMatch(/^200 findings/)
  expect(many).toContain('[Cut here.')
  for (const folder of ['..', '/etc', 'nowhere']) expect((await call('check', { folder })).isError).toBe(true)
})

test('the built command answers over stdin and stdout', async () => {
  await new Promise<void>((done, fail) => {
    execFile('npm', ['run', 'build', '-w', 'kit'], { cwd: root }, (error) => (error ? fail(error) : done()))
  })
  const client = new Client({ name: 'test', version: '1' })
  await client.connect(
    new StdioClientTransport({ command: 'node', args: [join(root, 'kit/dist/cli.js'), 'mcp'], cwd: root }),
  )
  try {
    const { tools } = await client.listTools()
    expect(tools.map(({ name }) => name).toSorted()).toEqual(['check', 'find_component', 'read_component'])
    expect(tools.every(({ annotations }) => annotations?.readOnlyHint)).toBe(true)
    const { content } = await client.callTool({ name: 'read_component', arguments: { name: 'button' } })
    expect(JSON.stringify(content)).toContain('# Button')
  } finally {
    await client.close()
  }
}, 30_000)
