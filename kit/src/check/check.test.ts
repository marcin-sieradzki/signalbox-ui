import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { describe, expect, test } from 'vitest'

import { checkFile } from './check.ts'
import { explained, say, type Rule } from './finding.ts'

const found = (source: string, strict = false, file = 'app.tsx') =>
  checkFile(file, source, { strict }).findings.map(({ rule, line }) => `${rule}:${line}`)
const message = (source: string, strict = false) => checkFile('app.tsx', source, { strict }).findings[0]?.message

type Sample = { rule: Rule; what: string; bad: string; good: string; file?: string }

const always: Sample[] = [
  { rule: 'plain-control', what: 'a button', bad: '<button>Go</button>', good: '<Button>Go</Button>' },
  {
    rule: 'plain-control',
    what: 'a link',
    bad: '<a href="/">Go</a>',
    good: '<Button render={<a href="/" />}>Go</Button>',
  },
  { rule: 'plain-control', what: 'an input', bad: '<input />', good: '<input type="hidden" />' },
  {
    rule: 'plain-control',
    what: "a router's link",
    bad: "import Go from 'next/link'; <Go href='/'>Home</Go>",
    good: "import Go from 'next/link'; <Button render={<Go href='/' />}>Home</Button>",
  },
  {
    rule: 'no-label',
    what: 'a control in a form without a Field',
    bad: "import { Input } from '@/components/ui/input'; <form><Stack><Input placeholder='City' /></Stack></form>",
    good: "import { Input } from '@/components/ui/input'; <form><Field label='City'><Input /></Field><Row><Input /></Row><Input aria-label='Find' /></form>",
  },
  {
    rule: 'no-label',
    what: 'a date in a form without a Field',
    bad: "import { DatePicker } from './ui/date-picker'; <form><DatePicker /></form>",
    good: "import { DatePicker } from './ui/date-picker'; import { Select } from './ui/select'; <form><Field label='Due'><DatePicker /></Field><DatePicker range names={['From', 'To']} /><Select aria-label='Show' items={[]} /></form>",
  },
  {
    rule: 'nested-dialog',
    what: 'a dialog in a dialog',
    bad: "import { Dialog } from '@/components/ui/dialog'; <Dialog title='Trip'><p><Dialog title='City' /></p></Dialog>",
    good: "import { Dialog } from '@/components/ui/dialog'; <><Dialog title='Trip' /><Dialog title='City' /></>",
  },
  {
    rule: 'nested-dialog',
    what: 'a question among the buttons of a drawer',
    bad: "import { AlertDialog as Ask } from './ui/alert-dialog'; import { Drawer } from './ui/drawer'; <Drawer actions={<Ask title='Delete?' />} />",
    good: "import { Dialog } from 'elsewhere'; import { Drawer, DrawerClose } from './ui/drawer'; <Drawer actions={<DrawerClose>Done</DrawerClose>}><Dialog /></Drawer>",
  },
  {
    rule: 'no-stop',
    what: 'a Stop that does nothing',
    bad: "import { Composer } from './ui/composer'; <Composer onSend={send} replying={busy} />",
    good: "import { Composer } from './ui/composer'; <><Composer onSend={send} replying={busy} onStop={stop} /><Composer {...chat} replying /><Composer onSend={send} /></>",
  },
  {
    rule: 'half-run',
    what: 'a Tool call that nobody can answer',
    bad: "import { ToolCall } from './ui/tool-call'; <ToolCall name='book' run={run} step='hotel' />",
    good: "import { ToolCall } from './ui/tool-call'; <><ToolCall name='book' run={run} step='hotel' onPress={press} /><ToolCall name='find' state='done' /><ToolCall {...call} run={run} /></>",
  },
  {
    rule: 'unasked-person',
    what: 'an allow that says yes',
    bad: "createAgent({ allow: (step) => step.action !== 'press' || confirm('Sure?') })",
    good: 'createAgent({ allow: (step) => (step.confirm ? ask(step.confirm) : true) })',
  },
  {
    rule: 'unasked-person',
    what: 'an allow kept elsewhere',
    bad: 'function allow() { return true } registerTools(agent, { allow })',
    good: 'function allow({ confirm }) { return !confirm } registerTools(agent, { allow })',
  },
  {
    rule: 'raw-color',
    what: 'a colour in a class',
    bad: "const box = 'bg-[#fff]'",
    good: "const box = 'bg-panel'",
  },
  {
    rule: 'raw-color',
    what: 'a colour in a style',
    bad: "<p style={{ color: 'rgb(1 2 3)' }} />",
    good: "<p style={{ color: 'var(--ink)' }} />",
  },
  {
    rule: 'raw-color',
    what: 'a colour in a drawing',
    bad: '<path fill="#123456" />',
    good: '<path fill="currentColor" />',
  },
  {
    rule: 'raw-color',
    what: 'a colour in CSS',
    file: 'app.css',
    bad: 'p { color: #123; }',
    good: ':root { --mine: #123; } p { color: var(--mine); }',
  },
]
const inStrict: Sample[] = [
  { rule: 'layout-div', what: 'a row', bad: '<div className="lg:flex" />', good: '<Stack direction="across" />' },
  { rule: 'layout-div', what: 'columns', bad: '<div className={cn("grid", x)} />', good: '<div className="border" />' },
  {
    rule: 'arbitrary-value',
    what: 'a value in brackets',
    bad: '<p className="p-[13px]" />',
    good: '<p className="p-3" />',
  },
  {
    rule: 'arbitrary-value',
    what: 'a variable in brackets',
    bad: "cn('text-(--mine)')",
    good: "cn('data-[state=open]:text-ink')",
  },
  {
    rule: 'dark-style',
    what: 'a dark style',
    bad: '<p className="lg:dark:text-ink" />',
    good: '<p className="text-ink" />',
  },
  {
    rule: 'outside-tokens',
    what: "Tailwind's colours",
    bad: '<p className="hover:bg-red-500/50" />',
    good: '<p className="hover:bg-alert/50" />',
  },
  {
    rule: 'outside-tokens',
    what: "Tailwind's spacing",
    bad: '<p className="-mt-7" />',
    good: '<p className="-mt-6" />',
  },
  {
    rule: 'outside-tokens',
    what: 'a class kept in a variable',
    bad: "const kinds = { a: 'p-7' }; <p className={cn(kinds[kind])} />",
    good: "const kinds = { a: 'p-6' }; <p className={cn(kinds[kind])} />",
  },
]

describe('every rule has a sample it finds and one it leaves alone', () => {
  test.each(always)('$rule: $what', ({ rule, bad, good, file }) => {
    for (const strict of [false, true]) {
      expect(found(bad, strict, file)).toContain(`${rule}:1`)
      expect(found(good, strict, file)).toEqual([])
    }
  })
  test.each(inStrict)('$rule, only in Strict mode: $what', ({ rule, bad, good }) => {
    expect(found(bad, true)).toEqual([`${rule}:1`])
    expect(found(bad)).toEqual([])
    expect(found(good, true)).toEqual([])
  })
})

test('names the right component', () => {
  expect(message('<input type="checkbox" />')).toContain('Use Checkbox.')
  expect(message('<input type="email" />')).toContain('Use Input.')
  expect(message('<p style={{ color: "#101216" }} />')).toContain('`page`')
})

test('leaves alone what it can not be sure of', () => {
  expect(found('createAgent({ allow: (step) => decide(step) })')).toEqual([])
  expect(found('createAgent({ allow: () => false })')).toEqual([])
  expect(found("import { allow } from './allow'; createAgent({ allow })")).toEqual([])
  expect(found("const names = ['top-7', '#general', '#123456']", true)).toEqual([])
})

describe('exceptions', () => {
  test('a reason switches a rule off for one line, and is listed', () => {
    const source = `const page = (
  <>
    {/* signalbox-ignore plain-control: the browser's own form post */}
    <button>Send</button>
    <button>Again</button>
  </>
)`
    const { findings, exceptions } = checkFile('app.tsx', source)
    expect(findings.map(({ line }) => line)).toEqual([5])
    expect(exceptions).toEqual([
      { file: 'app.tsx', line: 3, rule: 'plain-control', reason: "the browser's own form post" },
    ])
  })
  test('without a reason the rule stays on, and that is a finding too', () => {
    expect(found('// signalbox-ignore plain-control\nconst a = <a href="/">x</a>')).toEqual([
      'no-reason:1',
      'plain-control:2',
    ])
  })
  test('one that covers nothing is a finding', () => {
    expect(found('// signalbox-ignore raw-color: brand rules\nconst a = 1')).toEqual(['unused-exception:1'])
  })
  test('they work in CSS', () => {
    const { findings, exceptions } = checkFile('a.css', '/* signalbox-ignore raw-color: print */\np { color: #000; }')
    expect(findings).toEqual([])
    expect(exceptions).toHaveLength(1)
  })
})

test('says so when it can not read a file', () => {
  expect(found('const = 1')).toEqual(['unreadable:1'])
})

test('a finding names the usage rule that says why, and that rule is there', async () => {
  const [finding] = checkFile('app.tsx', '<div className="flex" />', { strict: true }).findings
  expect(say(finding!)).toMatch(/^app\.tsx:1 {2}layout-div \(stack\/no-flex-div\)\n {2}This/)
  for (const id of Object.values(explained)) {
    const rules = await readFile(join(import.meta.dirname, `../../../registry/${id.split('/')[0]}/rules.md`), 'utf8')
    expect(rules).toContain(`  Id: ${id}\n`)
  }
})
