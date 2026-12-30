import { cloneElement, createElement, type HTMLAttributes, type ReactElement, type ReactNode } from 'react'

import { cn } from '@/lib/signalbox'

/** The spaces we use, in steps of 4 px. */
export type Gap = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 10 | 14 | 16

/** One value, or one for each screen size from which it holds: phones first, `sm` from 640 px, `lg` from 1024 px. */
export type BySize<Value> = Value | { base?: Value; sm?: Value; lg?: Value }

type Classes<Value extends string | number> = Record<'base' | 'sm' | 'lg', Record<Value, string>>

/** The classes for a value at each size. Tailwind only sees names that are written out, hence the tables. */
export function bySize<Value extends string | number>(value: BySize<Value> | undefined, classes: Classes<Value>) {
  if (value === undefined) return
  if (typeof value !== 'object') return classes.base[value]
  return (['base', 'sm', 'lg'] as const).map((size) => {
    const chosen = value[size]
    return chosen === undefined ? undefined : classes[size][chosen]
  })
}

export const gaps: Classes<Gap> = {
  base: {
    0: 'gap-0',
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    6: 'gap-6',
    8: 'gap-8',
    10: 'gap-10',
    14: 'gap-14',
    16: 'gap-16',
  },
  sm: {
    0: 'sm:gap-0',
    1: 'sm:gap-1',
    2: 'sm:gap-2',
    3: 'sm:gap-3',
    4: 'sm:gap-4',
    6: 'sm:gap-6',
    8: 'sm:gap-8',
    10: 'sm:gap-10',
    14: 'sm:gap-14',
    16: 'sm:gap-16',
  },
  lg: {
    0: 'lg:gap-0',
    1: 'lg:gap-1',
    2: 'lg:gap-2',
    3: 'lg:gap-3',
    4: 'lg:gap-4',
    6: 'lg:gap-6',
    8: 'lg:gap-8',
    10: 'lg:gap-10',
    14: 'lg:gap-14',
    16: 'lg:gap-16',
  },
}

export type LayoutProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** Classes to add, for the box itself: a background, a border, its width. */
  className?: string
  /** The things to lay out. */
  children?: ReactNode
  /** The element to render instead of a `<div>`, so the page keeps its meaning: `<section />` or `<ul />`. */
  render?: ReactElement<{ className?: string }>
}

export function layout({ render, className, ...props }: LayoutProps, ...classes: Parameters<typeof cn>) {
  const all = { ...props, className: cn(...classes, className, render?.props.className) }
  return render ? cloneElement(render, all) : createElement('div', all)
}
