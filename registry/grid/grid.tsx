import { bySize, gaps, layout, type BySize, type Gap, type LayoutProps } from '@/lib/signalbox-layout'

type Columns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 12

export type GridProps = LayoutProps & {
  /** How many equal columns: 1 to 7, or 12. By screen size: `{ base: 1, sm: 2, lg: 3 }`. */
  columns: BySize<Columns>
  /** The space between things, in steps of 4 px: 0, 1, 2, 3, 4, 6, 8, 10, 14 or 16. By screen size: `{ base: 4, lg: 6 }`. */
  gap?: BySize<Gap>
}

const columnClasses = {
  base: {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    7: 'grid-cols-7',
    12: 'grid-cols-12',
  },
  sm: {
    1: 'sm:grid-cols-1',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
    5: 'sm:grid-cols-5',
    6: 'sm:grid-cols-6',
    7: 'sm:grid-cols-7',
    12: 'sm:grid-cols-12',
  },
  lg: {
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-5',
    6: 'lg:grid-cols-6',
    7: 'lg:grid-cols-7',
    12: 'lg:grid-cols-12',
  },
}

/** Puts things in equal columns, so they line up across rows too. */
export function Grid({ columns, gap = 4, ...props }: GridProps) {
  return layout(props, 'grid', bySize(columns, columnClasses), bySize(gap, gaps))
}
