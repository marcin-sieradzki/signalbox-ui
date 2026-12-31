import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Stack } from '@/components/ui/stack'

import type { Docs } from '../../../../registry/docs/markdown'
import data from '../../../generated/docs.json'
import { ComponentsNav } from '../../../ui/components-nav'
import { CopyButton } from '../../../ui/copy-button'
import { Example } from '../../../ui/example'
import { NavLink } from '../../../ui/nav-link'
import { OnThisPage } from '../../../ui/on-this-page'
import { Prose } from '../../../ui/prose'

const docs = data as Docs[]
const pages = docs.map(({ name, title, group }) => ({ name, title, group }))
const sections = [
  { id: 'install', title: 'Install' },
  { id: 'rules', title: 'When you use it' },
  { id: 'examples', title: 'Examples' },
  { id: 'props', title: 'Props' },
  { id: 'agents', title: 'For agents' },
]

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => docs.map(({ name }) => ({ slug: name }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params)
  return {
    title: page.title,
    description: page.rules.summary,
    alternates: { types: { 'text/markdown': `/docs/${page.name}.md` } },
  }
}

async function find(params: Props['params']) {
  const { slug } = await params
  const page = docs.find(({ name }) => name === slug)
  if (!page) throw new Error(`No docs for ${slug}`)
  return page
}

export default async function Page({ params }: Props) {
  const { name, title, group, install, rules, props, examples } = await find(params)
  const [first, ...more] = examples
  return (
      <Stack direction={{ base: 'down', lg: 'across' }} gap={{ base: 0, lg: 16 }} className="mx-auto max-w-7xl lg:px-11 lg:pt-12 lg:pb-24">
        <ComponentsNav pages={pages} current={name} />
        <main id="content" className="flex min-w-0 flex-1 flex-col gap-12 px-5 pt-8 pb-16 lg:gap-14 lg:p-0">
          <Stack gap={3}>
            <p className="text-sm text-ink-quiet">{group}</p>
            <h1 className="font-display text-4xl font-medium tracking-display lg:text-5xl">{title}</h1>
            <p className="max-w-xl text-lg text-ink-quiet">{rules.summary}</p>
          </Stack>
          {first && <Example component={name} {...first} />}

          <Section id="install">
            <Stack direction="across" gap={3} align="center" className="rounded-panel border border-line bg-panel py-2 pr-2 pl-5">
              <code className="min-w-0 flex-1 font-code text-sm wrap-anywhere">{install}</code>
              <CopyButton text={install} label="Copy" what="the install command" />
            </Stack>
            <p className="max-w-xl text-ink-quiet">
              The source, its usage rules and the Base land in your app, and are yours to change.
            </p>
          </Section>

          <Section id="rules">
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {rules.useFor.map((use) => (
                <li key={use}>
                  <Prose>{use}</Prose>
                </li>
              ))}
            </ul>
            <ul className="border-t border-line">
              {rules.dos.map(({ id, rule, why }) => (
                <Rule key={id} id={id} rule={rule}>
                  <Prose>{why}</Prose>
                </Rule>
              ))}
              {rules.donts.map(({ id, rule, instead, why }) => (
                <Rule key={id} id={id} rule={rule}>
                  <span className="text-ink">
                    <Prose>{instead}</Prose>
                  </span>{' '}
                  <Prose>{why}</Prose>
                </Rule>
              ))}
            </ul>
          </Section>

          {more.length > 0 && (
          <Section id="examples">
            <Stack gap={10}>
            {more.map((example) => (
              <Stack key={example.name} gap={3}>
                <h3 className="text-lg font-medium">{example.title}</h3>
                <p className="max-w-xl text-ink-quiet">{example.description}</p>
                <Example component={name} {...example} />
              </Stack>
            ))}
            </Stack>
          </Section>
          )}

          <Section id="props">
            <dl className="border-t border-line">
              {props.map((prop) => (
                <Stack key={prop.name} direction={{ base: 'down', lg: 'across' }} gap={{ base: 1, lg: 6 }} className="border-b border-line py-4">
                  <dt className="flex flex-col gap-1 lg:w-56 lg:shrink-0">
                    <code className="font-code text-sm font-medium">{prop.name}</code>
                    <code className="font-code text-sm wrap-anywhere text-ink-quiet">{prop.type}</code>
                  </dt>
                  <dd>
                    {prop.required && 'Required. '}
                    <Prose>{prop.description}</Prose>
                    {prop.default && (
                      <>
                        {' '}
                        Starts as <code className="font-code text-sm">{prop.default}</code>.
                      </>
                    )}
                  </dd>
                </Stack>
              ))}
            </dl>
          </Section>

          <Section id="agents">
            <p className="max-w-xl text-ink-quiet">
              <Prose>{rules.stop}</Prose>
            </p>
            <Stack direction="across" gap={3} wrap>
              <NavLink
                href={`/docs/${name}.md`}
                className="border border-line bg-raised px-5 text-sm font-medium shadow-raised hover:bg-well"
              >
                Open as Markdown
              </NavLink>
              <CopyButton text={{ from: `/docs/${name}.md` }} label="Copy for an agent" />
            </Stack>
          </Section>
        </main>
        <OnThisPage sections={sections.filter(({ id }) => id !== 'examples' || more.length > 0)} />
      </Stack>
  )
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="scroll-mt-8 font-display text-2xl font-medium tracking-display">
        {sections.find((section) => section.id === id)?.title}
      </h2>
      {children}
    </section>
  )
}

/** Its Id is also its address on the page, so a review can link to one rule. */
function Rule({ id, rule, children }: { id: string; rule: string; children: ReactNode }) {
  return (
    <li id={id.split('/')[1]} className="flex scroll-mt-8 flex-col gap-1 border-b border-line py-4 lg:flex-row lg:gap-6">
      <div className="flex-1">
        <p className="font-medium">
          <Prose>{rule}</Prose>
        </p>
        <p className="mt-1 font-code text-xs text-ink-quiet">{id}</p>
      </div>
      <p className="flex-1 text-ink-quiet">{children}</p>
    </li>
  )
}
