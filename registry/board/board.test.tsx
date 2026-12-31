import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Board } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'
import { act, type Run } from '@/lib/signalbox-run'

import { ThreeRuns } from './example'
import { finished, failed, waiting } from '../test/trip'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const named = (run: Run, name: string): Run => ({ ...run, id: name, name })
const seen = (text: string | RegExp) =>
  page
    .getByText(text)
    .elements()
    .filter((one) => one.checkVisibility())
const approval = () => page.getByRole('group', { name: /^Approval for/ })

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
  await render(<App first={[named(finished, 'Inbox'), named(waiting, 'Team trip'), named(waiting, 'Family trip')]} />)
  await expect.element(page.getByText('2 of 3 need you')).toBeVisible()
  await expect.element(approval()).toHaveAccessibleName('Approval for Team trip')
  await page.getByRole('button', { name: 'Show Family trip' }).click()
  await expect.element(approval()).toHaveAccessibleName('Approval for Family trip')
  await expect.element(page.getByRole('button', { name: /^Family trip/ })).toHaveAttribute('aria-pressed', 'true')
  await expect.element(page.getByRole('list', { name: 'Log of Family trip' })).toBeVisible()
})

test('never changes the Run under a finger', async () => {
  await page.viewport(1100, 900)
  const runs = [named(failed, 'Inbox'), named(waiting, 'Team trip')]
  const later = [named(waiting, 'Inbox'), act(runs[1]!, { by: 'person', do: 'approve', ask: 1, at: '' }).run]
  await render(<App first={runs} later={later} />)
  await expect.element(approval()).toHaveAccessibleName('Approval for Team trip')
  await page.getByRole('button', { name: 'Approve Harbour Hotel, Team trip' }).click()
  await expect.element(page.getByText('No run needs you')).toBeVisible()
  await page.getByRole('button', { name: 'Time passes' }).click()
  await expect.element(page.getByText('1 of 2 needs you')).toBeVisible()
  await expect.element(approval()).toHaveAccessibleName('Approval for Team trip')
})

test('draws only the chosen Run, with its controls in the ring and the Steps under it on a phone', async () => {
  await page.viewport(390, 900)
  await render(<ThreeRuns />)
  await expect.element(approval()).toBeVisible()
  expect(seen('Send invites')).toHaveLength(1)
  expect(seen('Write report')).toHaveLength(0)
  const box = (element: Element) => element.getBoundingClientRect()
  const ring = box(document.querySelectorAll('[data-ring]')[3]!)
  expect(box(approval().element()).top).toBeGreaterThan(ring.top)
  expect(box(approval().element()).bottom).toBeLessThan(ring.bottom)
  expect(box(seen('Find dates')[0]!).top).toBeGreaterThan(ring.bottom)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
})

test('goes by the room it has, not by the screen', async () => {
  await page.viewport(1200, 900)
  await render(
    <Stack className="w-3xl">
      <ThreeRuns />
    </Stack>,
  )
  await expect.element(approval()).toBeVisible()
  const ring = document.querySelectorAll('[data-ring]')[3]!.getBoundingClientRect()
  expect(seen('Find dates')[0]!.getBoundingClientRect().top).toBeGreaterThan(ring.bottom)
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
