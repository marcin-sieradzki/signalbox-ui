'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/signalbox'

import { NavLink } from './nav-link'

/** The page's own headings, with the one being read marked. */
export function OnThisPage({ sections }: { sections: { id: string; title: string }[] }) {
  const [reading, setReading] = useState(sections[0]?.id)

  useEffect(() => {
    const update = () => {
      const above = sections.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1) < 160)
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      setReading((atEnd && scrollY > 0 ? sections : above).at(-1)?.id ?? sections[0]?.id)
    }
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [sections])

  return (
    <nav aria-label="On this page" className="sticky top-8 hidden w-44 shrink-0 flex-col self-start lg:flex">
      {sections.map(({ id, title }) => (
        <NavLink
          key={id}
          href={`#${id}`}
          current={id === reading ? 'location' : undefined}
          className={cn(
            'min-h-9 rounded-none border-l-3 border-line pl-4 text-sm text-ink-quiet transition-colors duration-300 ease-settle motion-reduce:transition-none',
            id === reading && 'border-ink text-ink',
          )}
        >
          {title}
        </NavLink>
      ))}
    </nav>
  )
}
