/** Every colour, named by what it is for, with its light and its dark value together (ADR 0011). */
export const colors = {
  /** Behind everything. */
  page: { light: '#D6DDD8', dark: '#05080A' },
  /** Cards, menus and anything that sits on the page. */
  panel: { light: '#E6EBE7', dark: '#0B1114' },
  /** Tracks, selected rows and code, set into a panel. */
  well: { light: '#C7D0CA', dark: '#141C20' },
  ink: { light: '#0D1315', dark: '#E9F0EE' },
  'ink-quiet': { light: '#36423F', dark: '#A3B0B3' },
  /** Splits content. Never the only edge of a control. */
  line: { light: 'rgb(13 19 21 / 0.18)', dark: 'rgb(200 225 225 / 0.13)' },
  /** The edge of a control. */
  control: { light: 'rgb(13 19 21 / 0.58)', dark: 'rgb(200 225 225 / 0.42)' },
  /** The one thing on a screen a person should do, and the Train. */
  action: { light: '#F5B21F', dark: '#FFC53D' },
  'action-hover': { light: '#FFC03A', dark: '#FFD36B' },
  'action-edge': { light: '#6B4A00', dark: '#FFC53D' },
  'on-action': { light: '#0D1315', dark: '#05080A' },
  /** A strong fill that isn't the main action. */
  strong: { light: '#0D1315', dark: '#E9F0EE' },
  'strong-hover': { light: '#2B3538', dark: '#FFFFFF' },
  'on-strong': { light: '#E6EBE7', dark: '#05080A' },
  /** Track the Train hasn't reached. Decoration: the same fact is in words. */
  rail: { light: '#A3AEA8', dark: '#263238' },
  /** A Stop that needs a person, and errors. */
  stop: { light: '#9C1C14', dark: '#FF7A6B' },
  /** Dims the page behind a dialog. */
  scrim: { light: 'rgb(13 19 21 / 0.5)', dark: 'rgb(0 0 0 / 0.7)' },
  /** A way that is clear, and success. */
  clear: { light: '#005E38', dark: '#4BE39A' },
} as const satisfies Record<string, { light: string; dark: string }>

export type ColorName = keyof typeof colors

/** Values that are the same in both themes. Names Tailwind doesn't use, so none is replaced. */
export const shared = {
  'radius-control': '3px',
  'radius-panel': '4px',
  /** Under anything that floats over the page. Its edge is still a line. */
  'shadow-panel': '0 12px 32px rgb(0 0 0 / 0.28)',
  'font-text': "'Schibsted Grotesk Variable', system-ui, sans-serif",
  'font-display': "'Familjen Grotesk Variable', 'Schibsted Grotesk Variable', sans-serif",
  'font-code': "'JetBrains Mono Variable', ui-monospace, monospace",
  /** Light that passes over something while it loads. Its keyframes are in tokens-css.ts and entry.ts. */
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
  'tracking-tight': '-0.025em',
  'container-xs': '20rem',
  'container-sm': '24rem',
  'container-md': '28rem',
  'container-xl': '36rem',
  'container-3xl': '48rem',
  'breakpoint-sm': '40rem',
  'breakpoint-lg': '64rem',
  'font-weight-medium': '500',
  'font-weight-semibold': '600',
  'font-weight-bold': '700',
  'animate-spin': 'spin 1s linear infinite',
} as Record<string, string>

/** Pairs that must be readable: text at 4.5 to 1, edges and shapes at 3 to 1. */
export const pairs: { front: ColorName; back: ColorName; least: 4.5 | 3 }[] = [
  ...(['page', 'panel', 'well'] as const).flatMap((back) => [
    { front: 'ink' as const, back, least: 4.5 as const },
    { front: 'ink-quiet' as const, back, least: 4.5 as const },
    { front: 'stop' as const, back, least: 4.5 as const },
    { front: 'clear' as const, back, least: 4.5 as const },
  ]),
  { front: 'control', back: 'page', least: 3 },
  { front: 'control', back: 'panel', least: 3 },
  { front: 'action-edge', back: 'page', least: 3 },
  { front: 'action-edge', back: 'panel', least: 3 },
  { front: 'on-action', back: 'action', least: 4.5 },
  { front: 'on-action', back: 'action-hover', least: 4.5 },
  { front: 'on-strong', back: 'strong', least: 4.5 },
  { front: 'on-strong', back: 'strong-hover', least: 4.5 },
]
