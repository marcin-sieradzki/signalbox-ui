/** What a component's rules.md says, taken apart. */
export type Rules = {
  title: string
  summary: string
  useFor: string[]
  dos: { rule: string; why: string }[]
  donts: { rule: string; instead: string; why: string }[]
  stop: string
}

const headings = ['Use it for', 'Do', "Don't", 'Stop and say so'] as const

/** Lines that start with two spaces belong to the point above them. */
const points = (text: string) =>
  text
    .split(/^- /m)
    .slice(1)
    .map((point) => {
      const [rule = '', ...rest] = point.trim().split(/\n\s*/)
      const labelled: Record<string, string> = {}
      const loose = [rule]
      let last = ''
      for (const line of rest) {
        const label = /^(Why|Instead): *(.*)$/.exec(line)
        if (label?.[1]) labelled[(last = label[1])] = label[2] ?? ''
        else if (last) labelled[last] += ` ${line}`
        else loose.push(line)
      }
      return { rule: loose.join(' '), why: labelled.Why ?? '', instead: labelled.Instead ?? '' }
    })

/** Reads a rules.md, or says everything that is wrong with it (ADR 0006). `more` are headings it may have too. */
export function readRules(source: string, more: string[] = []): { rules: Rules; problems: string[] } {
  const problems: string[] = []
  const [intro = '', ...parts] = source.split(/^## /m)
  const sections = new Map(
    parts.map((part) => {
      const end = part.indexOf('\n')
      return [part.slice(0, end).trim(), part.slice(end + 1).trim()]
    }),
  )
  for (const name of sections.keys()) {
    if (![...headings, ...more].includes(name)) problems.push(`"${name}" is not one of our headings`)
  }
  for (const heading of headings) if (!sections.get(heading)) problems.push(`"${heading}" is missing or empty`)

  const title = /^# (.+)$/m.exec(intro)?.[1] ?? ''
  const summary = intro.replace(/^# .+$/m, '').trim()
  if (!title) problems.push('The title is missing')
  if (!summary) problems.push('The one-line summary under the title is missing')

  const dos = points(sections.get('Do') ?? '').map(({ rule, why }) => ({ rule, why }))
  const donts = points(sections.get("Don't") ?? '')
  for (const { rule, why } of [...dos, ...donts]) if (!why) problems.push(`"${rule}" has no reason`)
  for (const { rule, instead } of donts) if (!instead) problems.push(`"${rule}" doesn't say what to do instead`)

  const useFor = points(sections.get('Use it for') ?? '').map(({ rule }) => rule)
  return { rules: { title, summary, useFor, dos, donts, stop: sections.get('Stop and say so') ?? '' }, problems }
}
