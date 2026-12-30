import { bySize, gaps, layout, type BySize, type Gap, type LayoutProps } from '@/lib/signalbox-layout'

export type StackProps = LayoutProps & {
  /** Which way things follow each other. By screen size: `{ base: 'down', lg: 'across' }`. */
  direction?: BySize<'down' | 'across'>
  /** The space between things, in steps of 4 px: 0, 1, 2, 3, 4, 6, 8, 10, 14 or 16. By screen size: `{ base: 6, lg: 10 }`. */
  gap?: BySize<Gap>
  /** How things line up the other way: side by side, whether their tops or middles meet. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  /** Where things go when there is room left over. */
  justify?: 'start' | 'center' | 'end' | 'between'
  /** Lets things side by side move to a new line when they don't fit. */
  wrap?: boolean
}

const directions = {
  base: { down: 'flex-col', across: 'flex-row' },
  sm: { down: 'sm:flex-col', across: 'sm:flex-row' },
  lg: { down: 'lg:flex-col', across: 'lg:flex-row' },
}
const aligns = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
}
const justifies = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
}

/** Puts things under each other or side by side, with even space between them. */
export function Stack({ direction = 'down', gap = 4, align, justify, wrap, ...props }: StackProps) {
  return layout(
    props,
    'flex',
    bySize(direction, directions),
    bySize(gap, gaps),
    align && aligns[align],
    justify && justifies[justify],
    wrap && 'flex-wrap',
  )
}
