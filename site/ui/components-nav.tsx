'use client'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'

import { cn } from '@/lib/signalbox'

import { NavLink } from './nav-link'

type Page = { name: string; title: string; group: string }

/** Every component by group: down the side on a wide screen, behind a button on a phone. */
export function ComponentsNav({ pages, current }: { pages: Page[]; current: string }) {
  const groups = Map.groupBy(pages, (page) => page.group)
  const list = [...groups].map(([group, inGroup]) => (
    <section key={group} aria-label={group}>
      <p className="px-3 pb-1.5 text-sm font-semibold text-ink-quiet">{group}</p>
      <ul>
        {inGroup.map(({ name, title }) => (
          <li key={name}>
            <NavLink
              href={`/docs/${name}`}
              current={name === current ? 'page' : undefined}
              className={cn(
                'w-full border-l-3 border-transparent px-3 text-sm lg:min-h-9',
                name === current && 'border-action-edge bg-well font-semibold',
              )}
            >
              {title}
            </NavLink>
          </li>
        ))}
      </ul>
    </section>
  ))
  return (
    <>
      <Collapsible className="border-b border-line bg-panel lg:hidden">
        <CollapsibleTrigger className="group flex min-h-12 w-full cursor-pointer items-center justify-between px-5 font-semibold outline-ink focus-visible:outline-2">
          All components
          <svg
            width="14"
            height="14"
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="transition-transform duration-300 ease-settle group-data-open:rotate-180 motion-reduce:transition-none"
          >
            <path d="M2 4 L6 8 L10 4" className="fill-none stroke-ink" strokeWidth="2" />
          </svg>
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <nav aria-label="Components" className="flex flex-col gap-6 px-5 pt-2 pb-5">
            {list}
          </nav>
        </CollapsiblePanel>
      </Collapsible>
      <nav aria-label="Components" className="sticky top-8 hidden w-56 shrink-0 flex-col gap-6 self-start lg:flex">
        {list}
      </nav>
    </>
  )
}
