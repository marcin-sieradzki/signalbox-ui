import docs from '../generated/docs.json'
import { NavLink } from '../ui/nav-link'

// Stands in until the landing page is built (#18).
export default function Home() {
  return (
    <main id="content" className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Signalbox UI</h1>
      <p className="max-w-xl text-lg text-ink-quiet">
        A React design system on Vercel&apos;s UI SDK, where people and agents work the same controls. It is being built
        now.
      </p>
      <ul className="border-t border-line">
        {docs.map(({ name, title, rules }) => (
          <li key={name} className="flex flex-col border-b border-line py-3">
            <NavLink href={`/docs/${name}`} className="font-semibold underline underline-offset-4">
              {title}
            </NavLink>
            <span className="text-ink-quiet">{rules.summary}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
