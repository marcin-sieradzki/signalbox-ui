// The Tool Call shares a Run with the Ring: whoever acts, and wherever, both show the same.
import { useState } from 'react'

import { createAgent } from '@ui-sdk/react/agent'
import * as fc from 'fast-check'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Approval, type ApprovalPress } from '@/components/ui/approval'
import { ToolCall } from '@/components/ui/tool-call'
import { Ring } from '@/components/ui/ring'
import { act, currentStep, type Action, type Run } from '@/lib/signalbox-run'

import { after, finished, failed, switched, trip, waiting } from '../test/trip'

const calls = { dates: 'find_dates', 'book-harbour': 'book_harbour', 'book-garden': 'book_garden' }

/** An app that keeps one Run, with a Ring and its Approval above and a chat below. */
function app(first: Run) {
  let run = first
  let show: (run: Run) => void
  const tell = (action: object) => {
    const outcome = act(run, { by: 'agent', at: '10:50', ...action } as Action)
    run = outcome.run
    show(run)
    return outcome.ok ? undefined : outcome.reason
  }
  const press = (what: ApprovalPress) => tell(what)
  const App = () => {
    const [shown, setShown] = useState(run)
    show = setShown
    return (
      <>
        <section data-testid="ring">
          <Ring run={shown} />
          <Approval run={shown} onPress={press} />
        </section>
        <section data-testid="chat">
          {Object.entries(calls).map(([step, name]) => (
            <ToolCall key={step} name={name} run={shown} step={step} onPress={press} />
          ))}
        </section>
      </>
    )
  }
  return { App, tell, now: () => run }
}

const button = (name: string) => page.getByRole('button', { name, exact: true })
const onRing = (step: string) =>
  document.querySelector(`[data-step="${step}"]`)?.closest('li')?.querySelector('span.inline-flex')?.textContent
const inChat = (name: string) =>
  document.querySelector(`[role="group"][aria-label="${name}, Team trip"] span.inline-flex`)?.textContent
const both = (step: keyof typeof calls) => [onRing(step), inChat(calls[step])]

test('an approval in the chat moves the Ring, and the other way round', async () => {
  const one = app(waiting)
  const { unmount } = await render(<one.App />)
  expect(both('book-harbour')).toEqual(['Needs you', 'Needs you'])
  await button('Approve Harbour Hotel, Team trip, in the chat').click()
  expect(one.now().log.at(-1)).toMatchObject({ by: 'person', what: 'Approved Harbour Hotel' })
  one.tell({ do: 'start', step: 'book-harbour' })
  await expect.poll(() => both('book-harbour')).toEqual(['Running', 'Running'])
  await unmount()

  const other = app(waiting)
  await render(<other.App />)
  await button('Approve Harbour Hotel, Team trip').click()
  await expect.element(button('Approve Harbour Hotel, Team trip, in the chat')).toBeDisabled()
})

test.each([
  ['held', after(waiting, { by: 'person', do: 'hold' }), ['Held', 'Another way']],
  ['switched', switched, ['Another way', 'Planned']],
  ['failed', failed, ['Failed', 'Another way']],
  ['finished', finished, ['Done', 'Skipped']],
])('a %s Run reads the same in both places', async (_, run, words) => {
  const { App } = app(run)
  await render(<App />)
  expect(both('book-harbour')).toEqual([words[0], words[0]])
  expect(both('book-garden')).toEqual([words[1], words[1]])
})

test('an agent can hold from the chat, and is refused when it tries to approve, release or switch way', async () => {
  const agent = createAgent()
  const { App, now } = app(waiting)
  await render(<App />)
  const labels = agent.snapshot().map(({ label }) => label)
  expect(new Set(labels).size).toBe(labels.length)
  const press = async (verb: string) =>
    (await agent.act({ steps: [{ ref: `${verb}, Team trip, in the chat`, action: 'press' }] })).ok
  expect(await press('Approve Harbour Hotel')).toBe(false)
  expect(await press('Use Garden Hotel')).toBe(false)
  expect(now()).toEqual(waiting)
  expect(await press('Hold Harbour Hotel')).toBe(true)
  await expect.poll(() => both('book-harbour')).toEqual(['Held', 'Held'])
  expect(await press('Release Harbour Hotel')).toBe(false)
  expect(now().hold).toMatchObject({ by: 'agent' })
})

test('focus stays at the Tool Call when its Step is over', async () => {
  const { App, tell } = app(after(waiting, { by: 'person', do: 'approve', ask: 1 }))
  await render(<App />)
  tell({ do: 'start', step: 'book-harbour' })
  ;(button('Hold Harbour Hotel, Team trip, in the chat').element() as HTMLElement).focus()
  tell({ do: 'finish', step: 'book-harbour' })
  await expect.element(page.getByRole('group', { name: 'book_harbour, Team trip' })).toHaveFocus()
})

test('works by keyboard', async () => {
  const { App, now } = app(waiting)
  await render(<App />)
  ;(button('Approve Harbour Hotel, Team trip, in the chat').element() as HTMLElement).focus()
  await userEvent.keyboard('{Tab}{Enter}')
  expect(now().hold).toBeDefined()
  await expect.element(button('Release Harbour Hotel, Team trip, in the chat')).toHaveFocus()
})

test('on its own it says what it is given, and has nothing to press', async () => {
  await render(<ToolCall name="find_hotels" input={{ city: 'Rome', rooms: 6, near: ['park'] }} state="done" note="3" />)
  const call = page.getByRole('group', { name: 'find_hotels' })
  await expect.element(call).toHaveTextContent('find_hotelsDonecityRomerooms6near["park"]3')
  await expect.element(page.getByRole('button')).not.toBeInTheDocument()
})

test('a Step the Run does not have yet reads as planned', async () => {
  await render(<ToolCall name="book_train" run={waiting} step="train" onPress={() => undefined} />)
  await expect.element(page.getByText('Planned')).toBeVisible()
})

test('whatever is done, from the chat, the Ring or by the agent, both always show the same Run', async () => {
  const move = fc.record({ from: fc.constantFrom('ring', 'chat', 'bridge', 'work'), pick: fc.nat(20) })
  const agent = createAgent()
  const seen = new Set<string>()
  await fc.assert(
    fc.asyncProperty(
      fc.constantFrom(trip, waiting),
      fc.array(move, { minLength: 5, maxLength: 25 }),
      async (first, moves) => {
        const { App, tell, now } = app(first)
        const { unmount } = await render(<App />)
        try {
          for (const { from, pick } of moves) {
            const before = now()
            const step = currentStep(before)?.id
            if (from === 'work') {
              const does = [
                { do: 'ask', step, question: 'Book it?' },
                { do: 'start', step },
                { do: 'finish', step },
                { do: 'finish', step },
                { do: 'fail', step },
                { do: 'start', step },
              ]
              tell(does[pick % does.length]!)
            } else if (from === 'bridge') {
              const parts = agent.snapshot().filter(({ component }) => component === 'button')
              const part = parts[pick % (parts.length || 1)]
              if (part) {
                await agent.act({ steps: [{ ref: part.ref, action: 'press' }] })
                // The agent never lets work go on.
                expect(
                  now()
                    .log.slice(before.log.length)
                    .map(({ what }) => what),
                ).toEqual(now() === before ? [] : ['Held the run'])
              }
            } else {
              const buttons = [...document.querySelectorAll<HTMLElement>(`[data-testid="${from}"] button`)]
              buttons[pick % (buttons.length || 1)]?.click()
            }
            if (now() !== before) seen.add(`${from} ${now().log.at(-1)!.what.split(' ')[0]}`)
            await expect
              .poll(() => document.querySelector('[data-testid="ring"] [role="status"]')?.textContent ?? '')
              .toContain(now().log.at(-1)?.what ?? '')
            for (const id of Object.keys(calls) as (keyof typeof calls)[]) {
              const [ring, chat] = both(id)
              expect(ring).toBeTruthy()
              expect(chat).toBe(ring)
            }
          }
        } finally {
          await unmount()
        }
      },
    ),
    { numRuns: 40, seed: 14, endOnFailure: true },
  )
  // The random moves reached what matters, from both places.
  for (const what of [
    'ring Approved',
    'chat Approved',
    'ring Changed',
    'chat Changed',
    'chat Released',
    'bridge Held',
  ]) {
    expect([...seen]).toContain(what)
  }
}, 60_000)
