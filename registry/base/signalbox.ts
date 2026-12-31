import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge has to know our names, or it keeps both `rounded-control` and the class meant to replace it.
const merge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['check', 'control', 'panel'],
      shadow: ['raised', 'panel', 'action', 'clear'],
      font: ['text', 'display', 'code'],
      ease: ['settle'],
      tracking: ['display'],
      'drop-shadow': ['stop', 'clear'],
    },
  },
})

/** Joins classes. When two set the same thing, the later one wins. */
export function cn(...classes: ClassValue[]) {
  return merge(clsx(classes))
}
