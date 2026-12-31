/** Every colour, named by what it is for, with its light and its dark value together (ADR 0011). */
export const colors = {
  /** Behind everything. */
  page: { light: '#E4E8EE', dark: '#101216' },
  /** Light behind the one thing on a page that matters most. Fades out into the page. */
  glow: { light: '#FFFFFF', dark: '#2A3240' },
  /** Cards and fields. */
  panel: { light: '#F6F8FA', dark: '#1B1E24' },
  /** What can be pressed, and what floats: buttons, menus and dialogs. */
  raised: { light: '#FFFFFF', dark: '#2A2E36' },
  /** Rows a person points at and code, set into a panel. */
  well: { light: '#D9DFE7', dark: '#30353E' },
  ink: { light: '#12151B', dark: '#F4F6FA' },
  'ink-quiet': { light: '#4A5260', dark: '#A9B0BD' },
  /** Splits content. Never the only edge of a field. */
  line: { light: 'rgb(18 21 27 / 0.12)', dark: 'rgb(255 255 255 / 0.13)' },
  /** The edge of a field. */
  control: { light: 'rgb(18 21 27 / 0.56)', dark: 'rgb(255 255 255 / 0.45)' },
  /** Light on the upper edge of what is raised. */
  lit: { light: 'rgb(255 255 255 / 1)', dark: 'rgb(255 255 255 / 0.16)' },
  /** The one thing on a screen a person should do. */
  action: { light: '#12151B', dark: '#F4F6FA' },
  'action-hover': { light: '#2F3642', dark: '#FFFFFF' },
  'action-edge': { light: '#12151B', dark: '#F4F6FA' },
  'on-action': { light: '#FFFFFF', dark: '#101216' },
  /** The one that is chosen, and Steps that are done. */
  strong: { light: '#12151B', dark: '#F4F6FA' },
  'strong-hover': { light: '#2F3642', dark: '#FFFFFF' },
  'on-strong': { light: '#FFFFFF', dark: '#101216' },
  /** Part of a ring or a bar that is still to come. Decoration: the same fact is in words. */
  rail: { light: '#C2CAD5', dark: '#3A404B' },
  /** What needs a person, and errors. */
  stop: { light: '#B3154F', dark: '#FF8FB4' },
  'stop-glow': { light: 'rgb(179 21 79 / 0.3)', dark: 'rgb(255 143 180 / 0.75)' },
  /** What is at work, switched on or went well. */
  clear: { light: '#0A5CAB', dark: '#8CCBFF' },
  'clear-glow': { light: 'rgb(10 92 171 / 0.3)', dark: 'rgb(140 203 255 / 0.7)' },
  'on-clear': { light: '#FFFFFF', dark: '#101216' },
  /** Dims the page behind a dialog. */
  scrim: { light: 'rgb(18 21 27 / 0.4)', dark: 'rgb(0 0 0 / 0.65)' },
} as const satisfies Record<string, { light: string; dark: string }>

export type ColorName = keyof typeof colors

/** Values that are the same in both themes. Names Tailwind doesn't use, so none is replaced. */
export const shared = {
  'radius-check': '7px',
  /** Half the height of a button, so that its ends are round. */
  'radius-control': '22px',
  'radius-panel': '28px',
  /** On what is raised: light above, a soft shadow below. */
  'shadow-raised': 'inset 0 1px 0 var(--lit), 0 8px 20px -14px rgb(0 0 0 / 0.5)',
  /** Under anything that floats over the page. Its edge is still a line. */
  'shadow-panel': 'inset 0 1px 0 var(--lit), 0 24px 56px -16px rgb(0 0 0 / 0.45)',
  /** Light around the main action. */
  'shadow-action': '0 8px 28px -10px var(--action)',
  /** Light around what is switched on. */
  'shadow-clear': '0 0 20px -4px var(--clear-glow)',
  'font-text': "'Geist Variable', system-ui, sans-serif",
  'font-display': "'Geist Variable', system-ui, sans-serif",
  'font-code': "'Geist Mono Variable', ui-monospace, monospace",
  /** Large titles are set tight. */
  'tracking-display': '-0.045em',
  /** Light around a piece of the ring. */
  'drop-shadow-stop': '0 0 14px var(--stop-glow)',
  'drop-shadow-clear': '0 0 14px var(--clear-glow)',
  /** A piece of the ring that is at work. The keyframes are in tokens-css.ts and entry.ts. */
  'animate-breathe': 'breathe 1.8s ease-in-out infinite',
  /** Light that passes over something while it loads. */
  'animate-sweep': 'sweep 2.2s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
  /** A fast start and a soft landing. Never bounces. */
  'ease-settle': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
} as const

/**
 * Tailwind's own names and values that our components may use. An app that installs us already has
 * them. In this repository they are the only ones left, because Tailwind's defaults are off.
 */
export const allowed = {
  ...Object.fromEntries(
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 9, 10, 11, 12, 14, 16, 20, 24, 44, 48, 56].map((n) => [
      `spacing-${n}`,
      `${n / 4}rem`,
    ]),
  ),
  'text-xs': '0.75rem',
  'text-xs--line-height': 'calc(1 / 0.75)',
  'text-sm': '0.875rem',
  'text-sm--line-height': 'calc(1.25 / 0.875)',
  'text-base': '1rem',
  'text-base--line-height': 'calc(1.5 / 1)',
  'text-lg': '1.125rem',
  'text-lg--line-height': 'calc(1.75 / 1.125)',
  'text-xl': '1.25rem',
  'text-xl--line-height': 'calc(1.75 / 1.25)',
  'text-2xl': '1.5rem',
  'text-2xl--line-height': 'calc(2 / 1.5)',
  'text-4xl': '2.25rem',
  'text-4xl--line-height': 'calc(2.5 / 2.25)',
  'text-5xl': '3rem',
  'text-5xl--line-height': '1',
  'text-6xl': '3.75rem',
  'text-6xl--line-height': '1',
  'container-xs': '20rem',
  'container-sm': '24rem',
  'container-md': '28rem',
  'container-xl': '36rem',
  'container-2xl': '42rem',
  'container-3xl': '48rem',
  'container-5xl': '64rem',
  'container-7xl': '80rem',
  'breakpoint-sm': '40rem',
  'breakpoint-lg': '64rem',
  'font-weight-medium': '500',
  'font-weight-semibold': '600',
  'font-weight-bold': '700',
  'animate-spin': 'spin 1s linear infinite',
} as Record<string, string>

/** Pairs that must be readable: text at 4.5 to 1, edges and shapes at 3 to 1. */
export const pairs: { front: ColorName; back: ColorName; least: 4.5 | 3 }[] = [
  ...(['page', 'panel', 'raised', 'well'] as const).flatMap((back) => [
    { front: 'ink' as const, back, least: 4.5 as const },
    { front: 'ink-quiet' as const, back, least: 4.5 as const },
    { front: 'stop' as const, back, least: 4.5 as const },
    { front: 'clear' as const, back, least: 4.5 as const },
  ]),
  { front: 'control', back: 'page', least: 3 },
  { front: 'control', back: 'panel', least: 3 },
  { front: 'clear', back: 'panel', least: 3 },
  { front: 'on-clear', back: 'clear', least: 4.5 },
  { front: 'action-edge', back: 'page', least: 3 },
  { front: 'action-edge', back: 'panel', least: 3 },
  { front: 'on-action', back: 'action', least: 4.5 },
  { front: 'on-action', back: 'action-hover', least: 4.5 },
  { front: 'on-strong', back: 'strong', least: 4.5 },
  { front: 'on-strong', back: 'strong-hover', least: 4.5 },
]
