import { NavLink } from './nav-link'
import { ThemeButton } from './theme-button'

export function Header() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 lg:px-11">
      <NavLink href="/" className="gap-3 font-display text-xl font-bold">
        <Mark />
        Signalbox UI
      </NavLink>
      <ThemeButton />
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
