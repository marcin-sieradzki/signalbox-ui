import type { Rules } from './rules.ts'
import type { Example, Prop } from './source.ts'

/** All a docs page needs to know about one component. The site, the Markdown and `llms.txt` come from it. */
export type Docs = { name: string; title: string; group: string; aka: string[]; install: string; rules: Rules; props: Prop[]; examples: Example[] }

const cell = (text: string) => text.replaceAll('|', '\\|')

/** The docs page as Markdown, for an agent that reads without a browser. */
export function toMarkdown({ title, install, rules, props, examples }: Docs) {
  return `# ${title}

${rules.summary}

## Install

\`\`\`sh
${install}
\`\`\`

## Use it for

${rules.useFor.map((use) => `- ${use}`).join('\n')}

## Do

${rules.dos.map(({ id, rule, why }) => `- ${rule}\n  Id: ${id}\n  Why: ${why}`).join('\n')}

## Don't

${rules.donts.map(({ id, rule, instead, why }) => `- ${rule}\n  Id: ${id}\n  Instead: ${instead}\n  Why: ${why}`).join('\n')}

## Stop and say so

${rules.stop}

## Examples

${examples.map(({ title, description, code }) => `### ${title}\n\n${description}\n\n\`\`\`tsx\n${code}\n\`\`\``).join('\n\n')}

## Props

| Prop | Type | Starts as | What it does |
| --- | --- | --- | --- |
${props.map((prop) => `| \`${prop.name}\`${prop.required ? ' (required)' : ''} | \`${cell(prop.type)}\` | ${prop.default && `\`${prop.default}\``} | ${cell(prop.description)} |`).join('\n')}
`
}
