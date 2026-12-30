import type { Entry } from '../scripts/entry-type.ts'
import { colors, shared } from './tokens.ts'

/**
 * The one version we test against (ADR 0002). Written twice because npm saves a plain version with a
 * caret, which would let the next beta in. It saves a range as it stands.
 */
const uiSdk = '0.1.0-beta.26||0.1.0-beta.26'

const theme = (name: 'light' | 'dark') =>
  Object.fromEntries(Object.entries(colors).map(([color, value]) => [color, value[name]]))

/**
 * Everything the other Entries stand on. It only adds: it styles no element, so an app that already
 * has pages keeps their look.
 */
export default {
  name: 'base',
  type: 'registry:base',
  title: 'Base',
  description: 'The tokens for both themes, the typefaces and UI SDK at the version we test against.',
  dependencies: [
    `@ui-sdk/core@${uiSdk}`,
    `@ui-sdk/react@${uiSdk}`,
    '@fontsource-variable/familjen-grotesk',
    '@fontsource-variable/jetbrains-mono',
    '@fontsource-variable/schibsted-grotesk',
    'clsx',
    'tailwind-merge',
  ],
  files: [
    { path: 'signalbox.ts', type: 'registry:lib', target: '@lib/signalbox.ts' },
    { path: 'layout.ts', type: 'registry:lib', target: '@lib/signalbox-layout.ts' },
  ],
  cssVars: { theme: { ...shared }, light: theme('light'), dark: theme('dark') },
  css: {
    // Inside Tailwind's base layer, so every class wins over it wherever the CLI puts the import.
    '@import "@ui-sdk/core/layer.css" layer(base)': {},
    '@import "@fontsource-variable/familjen-grotesk"': {},
    '@import "@fontsource-variable/jetbrains-mono"': {},
    '@import "@fontsource-variable/schibsted-grotesk"': {},
    '@keyframes sweep': { from: { translate: '-100% 0' }, to: { translate: '300% 0' } },
  },
} satisfies Entry
