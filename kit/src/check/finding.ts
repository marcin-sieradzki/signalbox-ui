export const rules = {
  'plain-control': 'A control or link that an agent can not find.',
  'no-label': 'A form control without a name.',
  'nested-dialog': 'A dialog or drawer inside another.',
  'no-stop': 'A Composer that shows Stop, with nothing behind it.',
  'half-run': 'A Tool call with a Run but no Step, or nothing that takes its presses.',
  'unasked-person': 'An `allow` that lets an agent approve for a person.',
  'raw-color': 'A colour written out where a token belongs.',
  'arbitrary-value': 'A value made up in a class. Strict mode.',
  'dark-style': 'A `dark:` style, though a token already holds its dark value. Strict mode.',
  'outside-tokens': "A Tailwind value that isn't one of our tokens. Strict mode.",
  'layout-div': 'A `<div>` that lays things out. Strict mode.',
  'no-reason': 'A rule switched off without saying why.',
  'unused-exception': 'A rule switched off where it finds nothing.',
  unreadable: "A file that can't be parsed.",
} as const

export type Rule = keyof typeof rules

/** The usage rule behind a finding, by its Id, where one says why. */
export const explained: Partial<Record<Rule, string>> = {
  'no-label': 'field/own-label',
  'nested-dialog': 'dialog/no-nesting',
  'no-stop': 'composer/replying-with-stop',
  'half-run': 'tool-call/one-run-one-press',
  'unasked-person': 'approval/allow-asks-person',
  'layout-div': 'stack/no-flex-div',
}

/** A finding as people and agents read it. */
export const say = ({ file, line, rule, message }: Finding) =>
  `${file}:${line}  ${rule}${explained[rule] ? ` (${explained[rule]})` : ''}\n  ${message}`

export type Finding = { file: string; line: number; rule: Rule; message: string }

/** A place where someone switched off a rule, with the reason they gave (ADR 0011). */
export type Exception = { file: string; line: number; rule: string; reason: string }
