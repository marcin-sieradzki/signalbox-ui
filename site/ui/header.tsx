import { Stack } from '@/components/ui/stack'

import { HeaderMenu } from './header-menu'
import { NavLink } from './nav-link'
import { ThemeButton } from './theme-button'

const links = [
  { href: '/#chat', label: 'Chat' },
  { href: '/docs/button', label: 'Components' },
  { href: '/#agents', label: 'For agents' },
]

export function Header() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 lg:px-11">
      <NavLink href="/" className="gap-3 font-display text-xl font-bold">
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

/** A signal with its lamp lit. */
function Mark() {
  return (
    <svg width="18" height="30" viewBox="0 0 18 30" aria-hidden="true">
      <rect x="1" y="1" width="16" height="28" rx="2" className="fill-none stroke-ink" strokeWidth="2" />
      <rect x="5" y="7" width="8" height="4" className="fill-ink" />
      <circle cx="9" cy="21" r="4" className="fill-action stroke-ink" strokeWidth="1.5" />
    </svg>
  )
}
