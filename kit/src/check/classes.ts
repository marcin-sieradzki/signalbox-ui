import { allowed, colors } from '../../../registry/base/tokens.ts'
import type { Rule } from './finding.ts'

type Problem = { rule: Rule; message: string }

const color = /#[\da-f]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\([^)]*\)/i

/** The token with this very value, if there is one. */
function tokenFor(value: string) {
  const plain = value.toLowerCase().replace(/[\s_]/g, '')
  const found = Object.entries(colors).find(({ 1: token }) =>
    [token.light, token.dark].some((held) => held.toLowerCase().replace(/\s/g, '') === plain),
  )
  return found?.[0]
}

export function rawColor(text: string): Problem | undefined {
  const value = color.exec(text)?.[0]
  if (!value) return
  const token = tokenFor(value)
  const instead = token ? `\`${token}\`, which holds this value` : `a token such as \`panel\`, \`ink\` or \`action\``
  return { rule: 'raw-color', message: `${value} doesn't change with the theme. Use ${instead}.` }
}

const palette =
  'slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const paletteClass = new RegExp(`^[a-z-]+-(?:(?:${palette})-\\d+|black|white)(?:/\\d+)?$`)
const spacingClass =
  /^-?(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy]|[wh]|size|(?:min|max)-[wh]|inset(?:-[xy])?|top|right|bottom|left|start|end|basis|scroll-[pm][trblxyse]?)-(\d+(?:\.\d+)?)$/
const textClass = /^text-(xs|sm|base|lg|xl|\d+xl)(?:\/.+)?$/

/** Splits `lg:hover:p-4!` into its last part, leaving brackets whole. */
const utility = (name: string) => name.replace(/^(?:(?:[^:[\]()]|\[[^\]]*\]|\([^)]*\))+:)+/, '').replace(/^!|!$/g, '')

/** What is wrong with one class in Strict mode. */
export function strictClass(name: string): Problem | undefined {
  if (/(?:^|:)dark:/.test(name)) {
    return { rule: 'dark-style', message: `Remove \`${name}\`. A token already holds its dark value.` }
  }
  const value = utility(name)
  if (/^[a-z-]+-(?:\[.+\]|\(.+\))(?:\/.+)?$|^\[.+:.+\]$/.test(value)) {
    return { rule: 'arbitrary-value', message: `\`${name}\` holds a value made up here. Use a token.` }
  }
  const step = spacingClass.exec(value)?.[1]
  const size = textClass.exec(value)?.[1]
  if (
    paletteClass.test(value) ||
    (step !== undefined && !(`spacing-${step}` in allowed)) ||
    (size !== undefined && !(`text-${size}` in allowed))
  ) {
    return { rule: 'outside-tokens', message: `\`${name}\` is Tailwind's own value. Use one of our tokens.` }
  }
}
