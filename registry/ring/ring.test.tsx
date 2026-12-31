import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Approval } from '@/components/ui/approval'
import { Ring } from '@/components/ui/ring'
import { act, createRun, stepsOnTheWay, type Run } from '@/lib/signalbox-run'

import { after, finished, failed, switched, trip, waiting } from '../test/trip'

const { innerWidth, innerHeight } = window
afterEach(async () => {
  await page.viewport(innerWidth, innerHeight)
})

const step = (name: string) => page.getByRole('listitem').filter({ hasText: name }).last()
const show = (run: Run) => <Ring run={run} className="w-full" />
const piece = (id: string) => document.querySelector(`[data-piece="${id}"]`)!
const looks = () => [...document.querySelectorAll<SVGElement>('[data-piece]')].map((one) => one.dataset.look)

test('reads as an ordered list with every state in words, and leaves the ring out', async () => {
  await render(show(failed))
  await expect.element(page.getByRole('group', { name: 'Team trip' })).toBeVisible()
  await expect.element(step('Find dates')).toHaveTextContent('Find datesDone')
  await expect.element(step('Harbour Hotel')).toHaveTextContent('Harbour HotelFailedThe hotel site did not answer')
  await expect.element(step('Garden Hotel')).toHaveTextContent('Garden HotelAnother way€164 a night')
  await expect.element(step('Send invites')).toHaveTextContent('Send invitesPlanned')
  await expect.element(page.getByRole('list', { name: 'One of 2 ways' })).toBeVisible()
  expect(document.querySelector('[data-ring]')?.closest('[aria-hidden="true"]')).not.toBeNull()
})

test('says what changed, and when the Run needs a person', async () => {
  const { rerender } = await render(show(trip))
  const status = page.getByRole('status')
  await expect.element(status).toHaveTextContent('')
  await rerender(show(waiting))
  await expect.element(status).toHaveTextContent('Book Harbour Hotel for three nights? The run needs you.')
  await rerender(show(act(waiting, { by: 'person', do: 'hold', at: '10:50' }).run))
  await expect.element(status).toHaveTextContent('Held the run. The run is held.')
  await expect.element(step('Harbour Hotel')).toHaveTextContent('Harbour HotelHeld€182 a night')
  await rerender(show(finished))
  await expect.element(status).toHaveTextContent('Finished Send invites. The run has finished.')
})

test('has a piece for each Step on the way, in order, with the look of its state', async () => {
  const { rerender } = await render(show(waiting))
  expect(looks()).toEqual(['done', 'done', 'waiting', 'planned'])
  await rerender(show(act(waiting, { by: 'person', do: 'hold', at: '' }).run))
  expect(looks()).toEqual(['done', 'done', 'held', 'planned'])
  await rerender(show(switched))
  expect(looks()).toEqual(['done', 'done', 'planned', 'planned'])
  expect(piece('book-garden')).not.toBeNull()
  // The way it could still take is a thin line beside that piece.
  expect(document.querySelector('[data-way="harbour"]')).not.toBeNull()
  await rerender(show(finished))
  expect(looks()).toEqual(['done', 'done', 'done', 'done'])
})

test('a piece runs along the ring when its Step starts, and is just there with less motion', async () => {
  const lit = () => piece('dates').querySelectorAll('path')[1]!
  const { rerender } = await render(show(trip))
  expect(getComputedStyle(lit()).strokeDashoffset).toBe('100px')
  await rerender(show(after(trip, { by: 'agent', do: 'start', step: 'dates' })))
  // Tests run as for a person who asked for less motion.
  expect(getComputedStyle(lit()).strokeDashoffset).toBe('0px')
  expect(lit().getAnimations()).toEqual([])
})

test('puts the names around a large ring where there is room, and under it where there is not', async () => {
  const large = (
    <Ring run={waiting}>
      <Approval run={waiting} align="center" onPress={() => undefined} />
    </Ring>
  )
  await render(large)
  for (const width of [390, 800, 1200]) {
    await page.viewport(width, 900)
    const box = (element: Element) => element.getBoundingClientRect()
    const ring = () => box(document.querySelector('[data-ring]')!)
    const [dates, hotels, invites] = ['Find dates', 'Compare hotels', 'Send invites'].map((name) =>
      step(name).element(),
    )
    if (width === 1200) {
      await expect.poll(() => box(dates!).left).toBeGreaterThan(ring().right - 1)
      expect(box(hotels!).top).toBeGreaterThan(box(dates!).bottom)
      expect(box(invites!).right).toBeLessThan(ring().left + 1)
    } else {
      await expect.poll(() => box(dates!).top).toBeGreaterThan(ring().bottom)
    }
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
  }
})

test.each([1, 3, 6, 12, 40])('the pieces of %i Steps never touch', async (count) => {
  const path = Array.from({ length: count }, (_, index) => ({ id: `s${index}`, name: `Step ${index}` }))
  const run = createRun({ id: 'many', name: 'Many', path })
  await render(show(run))
  expect(stepsOnTheWay(run)).toHaveLength(document.querySelectorAll('[data-piece]').length)
  const ends = [...document.querySelectorAll('[data-piece]')].map((one) => {
    const path = one.querySelector('path')!
    const reach = path.getAttribute('stroke-linecap') === 'round' ? Number(path.getAttribute('stroke-width')) / 2 : 0
    return { from: path.getPointAtLength(0), to: path.getPointAtLength(path.getTotalLength()), reach }
  })
  ends.forEach(({ to, reach }, index) => {
    const { from } = ends[(index + 1) % ends.length]!
    expect(Math.hypot(to.x - from.x, to.y - from.y)).toBeGreaterThan(reach * 2 + 0.5)
  })
})

test.each(['light', 'dark'])('three ways of different lengths, small and large, in %s', async (theme) => {
  document.documentElement.className = theme
  const way = (id: string, ...names: string[]) => ({
    id,
    name: names[0] ?? 'Straight on',
    steps: names.map((name) => ({ id: name, name })),
  })
  const run = createRun({
    id: 'refund',
    name: 'Refund',
    path: [
      { id: 'check', name: 'Check order' },
      { branches: [way('a', 'Ask the bank', 'Wait'), way('b', 'Pay'), way('c')] },
      { id: 'mail', name: 'Send mail' },
    ],
  })
  await page.viewport(1100, 1300)
  const moved = act(act(run, { by: 'agent', do: 'start', step: 'check', at: '' }).run, {
    by: 'agent',
    do: 'finish',
    step: 'check',
    at: '',
  }).run
  await render(
    <div data-testid="page" className="bg-page p-4">
      {show(act(moved, { by: 'person', do: 'switch-way', to: 'b', at: '' }).run)}
      <Ring run={act(moved, { by: 'person', do: 'switch-way', to: 'c', at: '' }).run}>Straight on</Ring>
    </div>,
  )
  await expect.element(page.getByTestId('page')).toMatchScreenshot(`ring-three-ways-${theme}`)
})
