import { expect, test } from 'vitest'

import { readOpened } from './opened.ts'

const turn = (id: string, name: string, input: object) =>
  JSON.stringify({ type: 'assistant', message: { id, content: [{ type: 'tool_use', name, input }] } })

test('reads what a run opened, and when', () => {
  const transcript = [
    JSON.stringify({ type: 'system', tools: ['Skill'], skills: ['signalbox-ui'] }),
    turn('a', 'Glob', { pattern: '.claude/skills/signalbox-ui/SKILL.md' }),
    turn('b', 'Skill', { skill: 'signalbox-ui' }),
    turn('b', 'Read', { file_path: '/app/src/components/ui/table.rules.md' }),
    turn('c', 'Bash', { command: 'cat src/components/ui/button.rules.md src/components/ui/table.rules.md' }),
    turn('d', 'mcp__signalbox-ui__find_component', { need: 'a table' }),
    turn('e', 'Write', { file_path: '/app/src/app.tsx', content: 'button.rules.md' }),
    turn('f', 'Bash', { command: 'npm run misuse' }),
    JSON.stringify({ type: 'result' }),
  ].join('\n')
  expect(readOpened(transcript)).toEqual({ skill: 2, firstEdit: 5, rules: ['button', 'table'], server: 1, check: 1 })
})

test('a call that was refused or failed opened nothing', () => {
  const call = (id: string, command: string) =>
    JSON.stringify({
      type: 'assistant',
      message: { content: [{ type: 'tool_use', id, name: 'Bash', input: { command } }] },
    })
  const answer = (id: string, is_error: boolean) =>
    JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, is_error }] } })
  const transcript = [
    call('1', 'for f in card; do cat $f.rules.md; done'),
    answer('1', true),
    call('2', 'npm run build && npm run misuse'),
    answer('2', true),
    call('3', 'cat card.rules.md'),
    answer('3', false),
  ].join('\n')
  expect(readOpened(transcript)).toMatchObject({ rules: ['card'], check: 0 })
})

test('a run that only edits opened nothing', () => {
  expect(readOpened(turn('a', 'Edit', { file_path: 'x' }))).toEqual({
    skill: null,
    firstEdit: 1,
    rules: [],
    server: 0,
    check: 0,
  })
})
