import { Grid } from '@/components/ui/grid'
import { Stack } from '@/components/ui/stack'

import { CopyButton } from '../ui/copy-button'
import { Landing } from '../ui/landing/landing'
import { prompt } from '../ui/landing/prompt'
import { Showcase } from '../ui/landing/showcase'
import { heading, wide } from '../ui/landing/styles'
import { NavLink } from '../ui/nav-link'

const code = `import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

<Field label="Work email" help="We send the invite here.">
  <Input name="email" type="email" />
</Field>
<Button kind="action" type="submit">
  Send invite
</Button>`

const commands = [
  {
    text: 'npx shadcn@latest add https://signalbox.marcinsieradzki.com/r/button.json',
    what: 'the command that installs the Button',
    label: 'Copy command',
  },
  {
    text: 'npx shadcn@latest add https://signalbox.marcinsieradzki.com/r/skill.json',
    what: 'the command that installs the skill',
    label: 'Copy skill',
  },
] as const

const reasons = [
  {
    title: 'Yours to change',
    text: 'The shadcn CLI puts the source of each component in your app. Edit it like any other file.',
  },
  {
    title: 'Checked in light and dark',
    text: 'Every example runs in both themes, with an accessibility check and a picture to compare against.',
  },
  {
    title: 'Rules beside the code',
    text: 'Each component says when to use it and why. People read that in the docs, agents read it in your repository.',
  },
]

export default function Home() {
  return (
    <>
      <main id="content">
        <Stack gap={6} align="center" className={`pt-14 pb-14 text-center sm:pt-20 ${wide}`}>
          <h1 className="max-w-3xl font-display text-5xl font-medium tracking-display text-balance sm:text-6xl">
            Written for people and agents.
          </h1>
          <p className="max-w-xl text-xl text-balance text-ink-quiet">
            A React design system with the everyday pieces of an app, in light and dark. Install what you need and make
            it yours.
          </p>
          <Stack direction="across" gap={3} justify="center" wrap>
            <NavLink
              href="/docs/button"
              className="justify-center bg-action px-5 text-sm font-medium text-on-action hover:bg-action-hover"
            >
              See components
            </NavLink>
            <CopyButton text={prompt} label="Copy prompt" what="that installs it with your coding agent" />
          </Stack>
        </Stack>

        <Showcase />

        <section aria-labelledby="reasons-title" className={`pt-24 ${wide}`}>
          <Stack gap={10}>
            <h2 id="reasons-title" className={heading}>
              Plain to read, easy to change
            </h2>
            <Grid columns={{ base: 1, lg: 3 }} gap={{ base: 6, lg: 10 }}>
              {reasons.map(({ title, text }) => (
                <Stack key={title} gap={2} className="border-t border-line pt-5">
                  <h3 className="font-display text-xl font-medium">{title}</h3>
                  <p className="text-ink-quiet">{text}</p>
                </Stack>
              ))}
            </Grid>
          </Stack>
        </section>

        <section id="install" aria-labelledby="install-title" className={`pt-24 ${wide}`}>
          <Stack direction={{ base: 'down', lg: 'across' }} gap={{ base: 6, lg: 16 }} align="center">
            <Stack gap={4} className="w-full min-w-0 lg:flex-1">
              <h2 id="install-title" className={heading}>
                Start with one component
              </h2>
              <p className="max-w-xl text-ink-quiet">It brings the colours and type with it.</p>
              <Command {...commands[0]} />
              <p className="max-w-xl pt-3 text-ink-quiet">
                Working with Claude Code or Codex? Add the skill, which says which component to choose and how to write.
              </p>
              <Command {...commands[1]} />
            </Stack>
            {/* It scrolls sideways, so a keyboard has to reach it. */}
            <div
              tabIndex={0}
              role="group"
              aria-label="Code of a short form"
              className="w-full min-w-0 overflow-x-auto rounded-panel border border-line bg-panel p-6 shadow-raised outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2 lg:flex-1"
            >
              <pre className="font-code text-sm">
                <code className="font-code">{code}</code>
              </pre>
            </div>
          </Stack>
        </section>

        <Landing />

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
                refused where a person has to decide. If that will never matter in your app, use Base UI.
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

function Command({ text, what, label }: { text: string; what: string; label: string }) {
  return (
    <Stack
      direction="across"
      gap={3}
      align="center"
      className="max-w-xl rounded-panel border border-line bg-panel py-2 pr-2 pl-5"
    >
      <code className="min-w-0 flex-1 font-code text-sm wrap-anywhere">{text}</code>
      <CopyButton text={text} label={label} what={what} />
    </Stack>
  )
}
