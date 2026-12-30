// Writes base/theme.css, the stylesheet our own tests and site use, from tokens.ts.
// Tailwind's defaults are off in it, so a class outside our tokens does nothing (ADR 0011).
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { allowed, colors, shared } from '../base/tokens.ts'

const path = join(import.meta.dirname, '../base/theme.css')
const lines = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join('\n')
const theme = (name: 'light' | 'dark') =>
  lines(Object.fromEntries(Object.entries(colors).map(([color, value]) => [color, value[name]])))

const css = `/* Made by registry/scripts/tokens-css.ts from tokens.ts. Change that file, then run \`npm run tokens\`. */
@import 'tailwindcss';
@import '@ui-sdk/core/layer.css' layer(base);
@import '@fontsource-variable/familjen-grotesk';
@import '@fontsource-variable/jetbrains-mono';
@import '@fontsource-variable/schibsted-grotesk';

@theme {
  --*: initial;
${lines(allowed)}
${lines(shared)}

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes sweep {
    from {
      translate: -100% 0;
    }
    to {
      translate: 300% 0;
    }
  }
}

@theme inline {
${Object.keys(colors)
  .map((name) => `  --color-${name}: var(--${name});`)
  .join('\n')}
}

:root {
  color-scheme: light;
${theme('light')}
}

.dark {
  color-scheme: dark;
${theme('dark')}
}
`

if (!process.argv.includes('--check')) await writeFile(path, css)
else if ((await readFile(path, 'utf8').catch(() => '')) !== css) {
  console.error('base/theme.css is behind tokens.ts. Run `npm run tokens`.')
  process.exitCode = 1
}
