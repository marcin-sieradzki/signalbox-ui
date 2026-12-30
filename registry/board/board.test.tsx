import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Board } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { act, type Run } from '@/lib/signalbox-run'

import { ThreeRuns } from './example'
import { arrived, failed, waiting } from '../test/trip'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const named = (run: Run, name: string): Run => ({ ...run, id: name, name })
const seen = (text: string | RegExp) =>
  page
    .getByText(text)
    .elements()
    .filter((one) => one.checkVisibility())
const signal = () => page.getByRole('group', { name: /^Signal for/ })

function App({ first, later }: { first: Run[]; later?: Run[] }) {
  const [runs, setRuns] = useState(first)
  return (
    <>
      <Board
        runs={runs}
        onPress={(press, run) => {
          const outcome = act(run, { ...press, at: '10:50' })
          setRuns(runs.map((one) => (one === run ? outcome.run : one)))
          return outcome.ok ? undefined : outcome.reason
        }}
      />
      {later && <Button onClick={() => setRuns(later)}>Time passes</Button>}
    </>
  )
}

test('opens at the Run that needs a person, says how many do, and leads to the next', async () => {
  await page.viewport(1100, 900)
  await render(<App first={[named(arrived, 'Inbox'), named(waiting, 'Team trip'), named(waiting, 'Family trip')]} />)
  await expect.element(page.getByText('2 of 3 need you')).toBeVisible()
  await expect.element(signal()).toHaveAccessibleName('Signal for Team trip')
  await page.getByRole('button', { name: 'Show Family trip' }).click()
  await expect.element(signal()).toHaveAccessibleName('Signal for Family trip')
  await expect.element(page.getByRole('button', { name: /^Family trip/ })).toHaveAttribute('aria-pressed', 'true')
  await expect.element(page.getByRole('list', { name: 'Log of Family trip' })).toBeVisible()
})

test('never changes the Run under a finger', async () => {
  await page.viewport(1100, 900)
  const runs = [named(failed, 'Inbox'), named(waiting, 'Team trip')]
  const later = [named(waiting, 'Inbox'), act(runs[1]!, { by: 'person', do: 'approve', ask: 1, at: '' }).run]
  await render(<App first={runs} later={later} />)
  await expect.element(signal()).toHaveAccessibleName('Signal for Team trip')
  await page.getByRole('button', { name: 'Approve Harbour Hotel, Team trip' }).click()
  await expect.element(page.getByText('No run needs you')).toBeVisible()
  await page.getByRole('button', { name: 'Time passes' }).click()
  await expect.element(page.getByText('1 of 2 needs you')).toBeVisible()
  await expect.element(signal()).toHaveAccessibleName('Signal for Team trip')
})

test('on a phone the controls are above the Track, and only the chosen Run is drawn', async () => {
  await page.viewport(390, 900)
  await render(<ThreeRuns />)
  await expect.element(signal()).toBeVisible()
  expect(seen('Send invites')).toHaveLength(1)
  expect(seen('Write report')).toHaveLength(0)
  expect(signal().element().getBoundingClientRect().bottom).toBeLessThan(
    seen('Find dates')[0]!.getBoundingClientRect().top,
  )
})

test('between a phone and a wide screen the Tracks scroll inside the Board', async () => {
  await page.viewport(700, 900)
  await render(<ThreeRuns />)
  const list = page.getByRole('region', { name: 'Agents at work' }).element().querySelector('ul')!
  expect(list.scrollWidth).toBeGreaterThan(list.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
})

test('in a narrow place on a wide screen, the buttons go under the question', async () => {
  await page.viewport(1200, 900)
  await render(
    <Stack className="w-3xl">
      <ThreeRuns />
    </Stack>,
  )
  const question = signal().getByText('Book Harbour Hotel for three nights?')
  await expect.element(question).toBeVisible()
  expect(question.element().getBoundingClientRect().width).toBeGreaterThan(200)
})

test.each([
  [1200, 'light'],
  [1200, 'dark'],
  [390, 'light'],
  [390, 'dark'],
])('looks like the design at %i px, in %s', async (width, theme) => {
  document.documentElement.className = theme
  await page.viewport(width, 1300)
  await render(
    <div data-testid="page" className="bg-page">
      <ThreeRuns />
    </div>,
  )
  await expect.element(page.getByTestId('page')).toMatchScreenshot(`board-${width}-${theme}`)
})
