import { expect, test } from 'vitest'

import { readRules } from './rules.ts'

const good = `# Button

Runs an action.

## Use it for

- Booking.

## Do

- Say what happens.
  Why: An agent finds it by name,
  and so do people.

## Don't

- Don't use it to go somewhere.
  Instead: Use a link.
  Why: A link can be copied.

## Stop and say so

If nothing fits, ask.
`

test('takes the rules apart', () => {
  expect(readRules(good)).toEqual({
    problems: [],
    rules: {
      title: 'Button',
      summary: 'Runs an action.',
      useFor: ['Booking.'],
      dos: [{ rule: 'Say what happens.', why: 'An agent finds it by name, and so do people.' }],
      donts: [{ rule: "Don't use it to go somewhere.", instead: 'Use a link.', why: 'A link can be copied.' }],
      stop: 'If nothing fits, ask.',
    },
  })
})

test.each([
  ['a rule with no reason', '  Why: A link can be copied.\n', '"Don\'t use it to go somewhere." has no reason'],
  ['a don\'t with no alternative', '  Instead: Use a link.\n', '"Don\'t use it to go somewhere." doesn\'t say what to do instead'],
  ['no way out', 'If nothing fits, ask.\n', '"Stop and say so" is missing or empty'],
  ['no summary', 'Runs an action.\n', 'The one-line summary under the title is missing'],
])('refuses %s', (_, removed, problem) => {
  expect(readRules(good.replace(removed, '')).problems).toEqual([problem])
})

test('refuses a heading it does not know', () => {
  expect(readRules(good.replace('## Do\n', '## Tips\n')).problems).toEqual([
    '"Tips" is not one of our headings',
    '"Do" is missing or empty',
  ])
})
