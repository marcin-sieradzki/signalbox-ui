import { Stack } from '@/components/ui/stack'

import { HeaderMenu } from './header-menu'
import { NavLink } from './nav-link'
import { ThemeButton } from './theme-button'

const links = [
  { href: '/docs/button', label: 'Components' },
  { href: '/#install', label: 'Install' },
  { href: '/#agents', label: 'Agents' },
]

export function Header() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-11">
      <NavLink href="/" className="gap-3 font-display text-xl font-medium">
        <Mark />
        Signalbox UI
      </NavLink>
      <Stack direction="across" gap={3} align="center">
        <nav aria-label="Main" className="mr-3 hidden gap-6 text-sm font-medium sm:flex">
          {links.map(({ href, label }) => (
            <NavLink key={href} href={href} className="hover:underline hover:underline-offset-4">
              {label}
            </NavLink>
          ))}
        </nav>
        <ThemeButton />
        <HeaderMenu links={links} />
      </Stack>
    </header>
  )
}

/** A ring with one piece at work. */
function Mark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      aria-hidden="true"
      className="fill-none"
      strokeWidth="4"
      strokeLinecap="round"
    >
      <path d="M16.2 3.5A10 10 0 0 1 22.5 16.2" className="stroke-live" />
      <path d="M19 21A10 10 0 0 1 7 21" className="stroke-ink" />
      <path d="M3.5 16.2A10 10 0 0 1 9.8 3.5" className="stroke-ink" />
    </svg>
  )
}
