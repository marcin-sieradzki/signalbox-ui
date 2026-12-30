import { Stack } from '@/components/ui/stack'

import { CopyButton } from '../ui/copy-button'
import { Landing } from '../ui/landing/landing'
import { prompt } from '../ui/landing/prompt'
import { heading, wide } from '../ui/landing/styles'
import { NavLink } from '../ui/nav-link'

const code = `import { Board } from '@/components/ui/board'
import { act } from '@/lib/signalbox-run'

<Board
  runs={runs}
  onPress={(press, run) => {
    const outcome = act(run, { ...press, at: now() })
    save(outcome.run)
    // A refused press says why, on the Board.
    return outcome.ok ? undefined : outcome.reason
  }}
/>`

const skill = 'npx shadcn@latest add https://signalbox.marcinsieradzki.com/r/skill.json'

export default function Home() {
  return (
    <>
      <main id="content">
        <Stack
          direction={{ base: 'down', lg: 'across' }}
          gap={{ base: 6, lg: 16 }}
          align="end"
          justify="between"
          className={`pt-8 pb-10 ${wide}`}
        >
          <h1 className="w-full max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            The agent-first design system.
          </h1>
          <Stack gap={4} className="w-full max-w-md">
            <p className="text-balance text-ink-quiet">
              Agents build with it, agents operate it, and people stay in control.
            </p>
            <Stack direction="across" gap={3} wrap>
              <CopyButton
                text={prompt}
                label="Copy prompt"
                what="that installs it with your coding agent"
                kind="action"
              />
              <NavLink
                href="/docs/button"
                className="justify-center border border-control px-4 text-sm font-semibold hover:border-ink"
              >
                See components
              </NavLink>
            </Stack>
          </Stack>
        </Stack>

        <Landing />

        <section id="agents" aria-labelledby="agents-title" className={`pt-24 ${wide}`}>
          <Stack direction={{ base: 'down', lg: 'across' }} gap={{ base: 6, lg: 16 }} align="center">
            <Stack gap={4} className="w-full min-w-0 lg:flex-1">
              <h2 id="agents-title" className={heading}>
                Written so agents get it right
              </h2>
              <p className="max-w-xl text-ink-quiet">
                Each component ships with its own usage rules, tested examples and a check that fails on misuse. Risky
                actions ask a person first.
              </p>
              <p className="max-w-xl text-ink-quiet">
                One command installs the skill for Claude Code and Codex. It says which component to choose, how things
                move and how to write.
              </p>
              <Stack
                direction="across"
                gap={3}
                align="center"
                className="max-w-xl rounded-control bg-well py-1.5 pr-1.5 pl-4"
              >
                <code className="min-w-0 flex-1 font-code text-sm wrap-anywhere">{skill}</code>
                <CopyButton text={skill} label="Copy" what="the command that installs the skill" />
              </Stack>
            </Stack>
            {/* It scrolls sideways, so a keyboard has to reach it. */}
            <div
              tabIndex={0}
              role="group"
              aria-label="Code of a Board"
              className="w-full min-w-0 overflow-x-auto rounded-control bg-well p-5 outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2 lg:flex-1"
            >
              <pre className="font-code text-sm">
                <code className="font-code">{code}</code>
              </pre>
            </div>
          </Stack>
        </section>

        <section aria-labelledby="base-ui" className={`pt-24 pb-20 ${wide}`}>
          <Stack direction={{ base: 'down', lg: 'across' }} gap={{ base: 6, lg: 16 }}>
            <h2 id="base-ui" className={`${heading} w-full lg:flex-1`}>
              Why not Base UI?
            </h2>
            <Stack gap={4} className="w-full max-w-xl text-ink-quiet lg:flex-1">
              <p>
                For most apps, Base UI is the safer choice. It is stable and far more widely used. UI SDK is still a
                beta that changes between versions, so every component here is tied to the one it was tested with.
              </p>
              <p>
                We chose UI SDK for its agent bridge. An agent reads and works the same controls as a person, and is
                refused where a person has to decide. If no agent will ever work in your app, use Base UI.
              </p>
            </Stack>
          </Stack>
        </section>
      </main>
      <footer className={`border-t border-line pt-3 pb-6 text-sm text-ink-quiet ${wide}`}>
        <Stack direction="across" gap={3} align="center" justify="between" wrap>
          <NavLink href="https://www.marcinsieradzki.com" className="underline underline-offset-4">
            marcinsieradzki.com
          </NavLink>
          <span>Built on Vercel&apos;s UI SDK</span>
        </Stack>
      </footer>
    </>
  )
}
