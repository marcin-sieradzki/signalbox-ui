import { afterEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Track } from '@/components/ui/track'
import { act, createRun, type Run } from '@/lib/signalbox-run'

import { after, arrived, booked, failed, rerouted, trip, waiting } from '../test/trip'

const { innerWidth, innerHeight } = window
afterEach(async () => {
  vi.restoreAllMocks()
  await page.viewport(innerWidth, innerHeight)
})

const stop = (name: string) => page.getByRole('listitem').filter({ hasText: name }).last()
const show = (run: Run, direction: 'across' | 'down' = 'across') => (
  <Track run={run} direction={direction} className="w-full" />
)

test('reads as an ordered list with every state in words, and leaves the Train out', async () => {
  await render(show(failed))
  await expect.element(page.getByRole('group', { name: 'Team trip' })).toBeVisible()
  await expect.element(stop('Find dates')).toHaveTextContent('Find datesDone')
  await expect.element(stop('Harbour Hotel')).toHaveTextContent('Harbour HotelFailedThe hotel site did not answer')
  await expect.element(stop('Garden Hotel')).toHaveTextContent('Garden HotelAnother way€164 a night')
  await expect.element(stop('Send invites')).toHaveTextContent('Send invitesPlanned')
  await expect.element(page.getByRole('list', { name: 'One of 2 ways' })).toBeVisible()
  const train = document.querySelector('[data-train]')
  expect(train?.closest('[aria-hidden="true"]')).not.toBeNull()
})

test('says what changed, and when the Run needs a person', async () => {
  const { rerender } = await render(show(trip))
  const status = page.getByRole('status')
  await expect.element(status).toHaveTextContent('')
  await rerender(show(waiting))
  await expect.element(status).toHaveTextContent('Book Harbour Hotel for three nights? The run needs you.')
  await rerender(show(act(waiting, { by: 'person', do: 'hold', at: '10:50' }).run))
  await expect.element(status).toHaveTextContent('Held the run. The run is held.')
  await expect.element(stop('Harbour Hotel')).toHaveTextContent('Harbour HotelHeld€182 a night')
  await rerender(show(arrived))
  await expect.element(status).toHaveTextContent('Finished Send invites. The run has arrived.')
})

test('shows one direction at a time, by screen size', async () => {
  await render(<Track run={waiting} direction={{ base: 'down', sm: 'across' }} />)
  for (const width of [390, 800]) {
    await page.viewport(width, 600)
    await expect
      .poll(
        () =>
          page
            .getByText('Find dates')
            .elements()
            .filter((name) => name.checkVisibility()).length,
      )
      .toBe(1)
    const [dates, invites] = ['Find dates', 'Send invites'].map((name) =>
      page
        .getByText(name)
        .elements()
        .find((one) => one.checkVisibility())!
        .getBoundingClientRect(),
    )
    expect(dates!.x === invites!.x).toBe(width === 390)
  }
})

describe('the Train', () => {
  const center = (element: Element | null) => {
    const { x, y, width, height } = element!.getBoundingClientRect()
    return { x: x + width / 2, y: y + height / 2 }
  }
  const train = () => document.querySelector('[data-train]')!
  const at = (id: string) => center(document.querySelector(`[data-stop="${id}"]`))
  const withMotion = () =>
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ matches: false, media: query }) as MediaQueryList)
  const close = (a: { x: number; y: number }, b: { x: number; y: number }, by = 1) => {
    expect(Math.abs(a.x - b.x)).toBeLessThan(by)
    expect(Math.abs(a.y - b.y)).toBeLessThan(by)
  }
  const pauseAt = (part: number) => {
    const [glide] = train().getAnimations()
    glide!.pause()
    glide!.currentTime = part * Number(glide!.effect!.getTiming().duration)
  }

  test.each(['across', 'down'] as const)('glides along the line to another way, %s', async (direction) => {
    withMotion()
    const { rerender } = await render(show(waiting, direction))
    await rerender(show(rerouted, direction))
    pauseAt(0)
    close(center(train()), at('book-harbour'))
    // On its way it passes both ends of the piece that joins the two lines.
    const joint = document.querySelector('[data-way="garden"][data-end="in"]')!.getBoundingClientRect()
    const seen: { x: number; y: number }[] = []
    for (let part = 0; part <= 1; part += 0.002) {
      pauseAt(part)
      seen.push(center(train()))
    }
    for (const end of [
      { x: joint.left, y: joint.top },
      { x: joint.right, y: joint.bottom },
    ]) {
      expect(Math.min(...seen.map(({ x, y }) => Math.hypot(x - end.x, y - end.y)))).toBeLessThan(6)
    }
    pauseAt(0.9999)
    close(center(train()), at('book-garden'))
  })

  test('goes on from where it is when the Run moves again', async () => {
    withMotion()
    const { rerender } = await render(show(after(trip)))
    await rerender(show(waiting))
    const [glide] = train().getAnimations()
    glide!.playbackRate = 0.0001
    glide!.currentTime = 150
    const halfway = center(train())
    expect(halfway.x).toBeLessThan(at('book-harbour').x - 5)
    await rerender(show(booked))
    pauseAt(0)
    close(center(train()), halfway, 3)
  })

  test('is just there for a person who asked for less motion', async () => {
    const { rerender } = await render(show(trip))
    await rerender(show(waiting))
    expect(train().getAnimations()).toEqual([])
    close(center(train()), at('book-harbour'))
  })
})

test.each(['light', 'dark'])('three ways of different lengths, both directions, in %s', async (theme) => {
  document.documentElement.className = theme
  const way = (id: string, ...names: string[]) => ({
    id,
    name: names[0] ?? 'Straight on',
    stops: names.map((name) => ({ id: name, name })),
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
  await page.viewport(900, 1000)
  const moved = act(act(run, { by: 'agent', do: 'start', stop: 'check', at: '' }).run, {
    by: 'agent',
    do: 'finish',
    stop: 'check',
    at: '',
  }).run
  await render(
    <div data-testid="page" className="bg-page p-4">
      {show(act(moved, { by: 'person', do: 'reroute', to: 'b', at: '' }).run)}
      {show(act(moved, { by: 'person', do: 'reroute', to: 'c', at: '' }).run, 'down')}
    </div>,
  )
  await expect.element(page.getByTestId('page')).toMatchScreenshot(`track-three-ways-${theme}`)
})
