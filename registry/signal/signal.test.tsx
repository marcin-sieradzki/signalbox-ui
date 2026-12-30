import { createAgent } from '@ui-sdk/react/agent'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Signal, type SignalPress } from '@/components/ui/signal'
import { act, type Action, type Run } from '@/lib/signalbox-run'

import { WithAnAgent } from './example'
import { after, failed, trip, waiting } from '../test/trip'

const button = (name: string) => page.getByRole('button', { name, exact: true })
const approve = () => button('Approve Harbour Hotel, Team trip')

/** An app that keeps the Run. `now` gives the Run as it is, and takes what the agent does. */
function app(first: Run, name = first.name) {
  let run = { ...first, name }
  let show: (run: Run) => void
  const tell = (action: object) => {
    const outcome = act(run, { by: 'agent', at: '10:50', ...action } as Action)
    run = outcome.run
    show(run)
    return outcome.ok ? undefined : outcome.reason
  }
  const App = () => {
    const [shown, setShown] = useState(run)
    show = setShown
    return <Signal run={shown} onPress={(press: SignalPress) => tell(press)} />
  }
  return { App, tell, now: () => run }
}

test('an Approve lets the Stop go ahead, and keeps the focus', async () => {
  const { App, now } = app(waiting)
  await render(<App />)
  await expect.element(page.getByText('Needs you')).toBeVisible()
  await userEvent.tab()
  await expect.element(approve()).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByText('Approved.')).toBeVisible()
  await expect.element(approve()).toHaveFocus()
  expect(now().log.at(-1)).toMatchObject({ by: 'person', what: 'Approved Harbour Hotel' })
})

test('a Hold waits for the Stop at work, says so, and is released on the same button', async () => {
  const { App, tell, now } = app(after(trip, { by: 'agent', do: 'start', stop: 'dates' }))
  await render(<App />)
  await button('Hold Find dates, Team trip').click()
  await expect.element(page.getByText('Find dates is still running and finishes first.')).toBeVisible()
  tell({ do: 'finish', stop: 'dates' })
  await expect.element(page.getByText('Nothing starts until you release it.')).toBeVisible()
  expect(tell({ do: 'start', stop: 'hotels' })).toBe('The run is held.')
  await expect.element(button('Release Compare hotels, Team trip')).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(now().hold).toBeUndefined()
})

test('a double click on Hold holds', async () => {
  const { App, now } = app(waiting)
  await render(<App />)
  await button('Hold Harbour Hotel, Team trip').dblClick()
  expect(now().hold).toBeDefined()
})

test('a late press says why it was refused', async () => {
  const changed = after(waiting, { by: 'agent', do: 'ask', stop: 'book-harbour', question: 'Book it for €210?' })
  // The page still shows the first Ask.
  await render(
    <Signal
      run={waiting}
      onPress={async (press) => {
        const outcome = act(changed, { ...press, at: '10:50' })
        return outcome.ok ? undefined : outcome.reason
      }}
    />,
  )
  await approve().click()
  await expect.element(page.getByRole('alert')).toHaveTextContent('What is asked has changed since this was shown.')
})

test('when the Run ends, focus stays at the Signal', async () => {
  const { App, tell } = app(
    after(waiting, { by: 'person', do: 'approve', ask: 1 }, { by: 'agent', do: 'start', stop: 'book-harbour' }),
  )
  await render(<App />)
  await userEvent.tab()
  tell({ do: 'fail', stop: 'book-harbour', note: 'The site did not answer' })
  await expect.element(page.getByText('Harbour Hotel failed')).toBeVisible()
  await expect.element(page.getByRole('group', { name: 'Signal for Team trip' })).toHaveFocus()
})

test('a Run can go another way and back until work starts, and then it says why not', async () => {
  const { App, tell, now } = app(waiting)
  await render(<App />)
  await button('Reroute to Garden Hotel, Team trip').click()
  await expect.element(page.getByText('Garden Hotel is next')).toBeVisible()
  await expect.element(button('Reroute to Harbour Hotel, Team trip')).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  tell({ do: 'ask', stop: 'book-harbour', question: 'Book it?' })
  await approve().click()
  tell({ do: 'start', stop: 'book-harbour' })
  const late = button('Reroute to Garden Hotel, Team trip')
  await expect
    .element(late)
    .toHaveAccessibleDescription('The run can no longer change its way. Work on Harbour Hotel has already started.')
  await late.click({ force: true })
  expect(now().log.at(-1)?.what).toBe('Started Harbour Hotel')
})

test('a failed way can be left for the other, and not gone back to', async () => {
  const { App, now } = app(failed)
  await render(<App />)
  await expect.element(page.getByText('Harbour Hotel failed')).toBeVisible()
  await button('Reroute to Garden Hotel, Team trip').click()
  await expect.element(page.getByText('Garden Hotel is next')).toBeVisible()
  expect(now().log.at(-1)?.what).toBe('Changed to Garden Hotel')
  await expect.element(page.getByRole('button', { name: /^Reroute/ })).not.toBeInTheDocument()
})

test('an agent may hold, and can neither approve, release nor reroute', async () => {
  const agent = createAgent()
  const [team, family] = [app(waiting), app(waiting, 'Family trip')]
  await render(
    <>
      <team.App />
      <family.App />
    </>,
  )
  const press = (ref: string) => agent.act({ steps: [{ ref, action: 'press' }] })
  const labels = agent.snapshot().map(({ label }) => label)
  expect(new Set(labels).size).toBe(6)

  const refused = await press('Approve Harbour Hotel, Team trip')
  expect(refused.ok).toBe(false)
  expect(refused.error?.message).toMatch(/person/i)
  expect((await press('Reroute to Garden Hotel, Team trip')).ok).toBe(false)
  expect(team.now()).toEqual(waiting)

  expect((await press('Hold Harbour Hotel, Family trip')).ok).toBe(true)
  expect(family.now().log.at(-1)).toMatchObject({ by: 'agent', what: 'Held the run' })
  expect(team.now()).toEqual(waiting)
  await expect.element(button('Release Harbour Hotel, Family trip')).toBeVisible()
  expect((await press('Release Harbour Hotel, Family trip')).ok).toBe(false)
  expect(family.now().hold).toBeDefined()
})

test('with an allow that asks, the answer decides', async () => {
  const allow = vi.fn((step: { confirm?: string }) => !step.confirm)
  const agent = createAgent({ allow })
  const { App, now } = app(waiting)
  await render(<App />)
  const press = () => agent.act({ steps: [{ ref: 'Approve Harbour Hotel, Team trip', action: 'press' }] })
  expect((await press()).ok).toBe(false)
  expect(allow.mock.calls[0]?.[0].confirm).toBe('Approves: Book Harbour Hotel for three nights?')
  allow.mockReturnValue(true)
  expect((await press()).ok).toBe(true)
  expect(now().log.at(-1)).toMatchObject({ by: 'person', what: 'Approved Harbour Hotel' })
})

test('in the example, only a yes lets the agent through', async () => {
  await render(<WithAnAgent />)
  for (const [answer, seen] of [
    ['No', 'Needs you'],
    ['Yes, let it', 'Approved.'],
  ] as const) {
    await button('Let the agent try to approve').click()
    await expect.element(page.getByText('Approves: Pay €40 back to Anna?', { exact: false })).toBeVisible()
    await button(answer).click()
    await expect.element(page.getByText(seen)).toBeVisible()
  }
})
