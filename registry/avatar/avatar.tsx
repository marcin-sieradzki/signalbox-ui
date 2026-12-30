'use client'

import { Avatar as UiSdkAvatar, AvatarFallback, AvatarImage } from '@ui-sdk/react/avatar'

import { cn } from '@/lib/signalbox'

export type AvatarProps = {
  /** The person's name. Two letters of it show when there is no picture. */
  name: string
  /** The address of a picture. */
  src?: string
  /** Set it where the name is written beside this, so that it isn't read out twice. */
  nameIsBeside?: boolean
  /** Classes to add. */
  className?: string
}

/** A person, as a picture or two letters. */
export function Avatar({ name, src, nameIsBeside, className }: AvatarProps) {
  return (
    <UiSdkAvatar
      role={nameIsBeside ? undefined : 'img'}
      aria-label={nameIsBeside ? undefined : name}
      aria-hidden={nameIsBeside}
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-control border border-line bg-well',
        'font-code text-xs font-semibold text-ink select-none',
        className,
      )}
    >
      {src && <AvatarImage src={src} alt="" className="size-full object-cover" />}
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </UiSdkAvatar>
  )
}

/** The first letters of the first and the last word, or the first two of a single word. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/)
  // Whole letters: "É" and "👩‍🚀" are each one, however many characters they take.
  const letters = words.map((word) => [...new Intl.Segmenter().segment(word)].map(({ segment }) => segment))
  const [first = [], last] = [letters[0], letters.length > 1 ? letters.at(-1) : undefined]
  return (last ? [first[0], last[0]] : first.slice(0, 2)).join('').toLocaleUpperCase()
}
