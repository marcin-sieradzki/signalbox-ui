// Tabs, Segmented Control and Accordion: three ways to show a part of a page.
import { createAgent } from '@ui-sdk/react/agent'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Accordion } from '@/components/ui/accordion'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Tabs } from '@/components/ui/tabs'

const options = ['Week', 'Month', 'Year'].map((label) => ({ value: label.toLowerCase(), label }))
const tabs = options.map((option) => ({ ...option, content: `By ${option.value}` }))
const sections = options.map(({ value, label }) => ({ value, title: label, content: `By ${value}` }))

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
afterEach(() => motion('reduce'))

describe.each([
  { name: 'Tabs', role: 'tab', Shown: () => <Tabs label="Runs" tabs={tabs} />, slot: 'tabs-indicator' },
  {
    name: 'Segmented Control',
    role: 'radio',
    Shown: () => <SegmentedControl aria-label="Runs" defaultValue="week" options={options} />,
    slot: 'segmented-control-indicator',
  },
] as const)('the cover of $name', ({ role, Shown, slot }) => {
  const cover = () => document.querySelector(`[data-slot="${slot}"]`)!
  const edges = () => /inset\(([^)]*?)(?: round|\))/.exec(getComputedStyle(cover()).clipPath)![1]!.split(' ')
  const press = (name: string) => page.getByRole(role, { name }).click()
  const isOver = (name: string) => {
    const row = cover().getBoundingClientRect()
    const box = page.getByRole(role, { name }).element().getBoundingClientRect()
    const [, right = '0', , start = right] = edges()
    expect(Number.parseFloat(start)).toBeCloseTo(box.left - row.left, 0)
    expect(Number.parseFloat(right)).toBeCloseTo(row.right - box.right, 0)
  }

  test('its names lie exactly over the real ones', async () => {
    await render(<Shown />)
    for (const { label } of options) {
      const real = page.getByRole(role, { name: label }).element()
      const copy = [...cover().querySelectorAll('span span')].find((one) => one.textContent === label)!
      const [a, b] = [real, copy].map((one) => one.getBoundingClientRect())
      expect([b!.left, b!.top, b!.width, b!.height]).toEqual([a!.left, a!.top, a!.width, a!.height])
    }
  })

  test('goes at once for a person who asked for less motion', async () => {
    await render(<Shown />)
    isOver('Week')
    await press('Year')
    expect(cover().getAnimations()).toHaveLength(0)
    isOver('Year')
  })

  test('glides, and turns around in the middle without a jump', async () => {
    await motion('no-preference')
    await render(<Shown />)
    await Promise.all(
      cover()
        .getAnimations()
        .map((one) => one.finished),
    )
    page
      .getByRole(role, { name: 'Year' })
      .element()
      .dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await vi.waitFor(() => expect(cover().getAnimations()).toHaveLength(1))
    const [first] = cover().getAnimations()
    first!.pause()
    first!.currentTime = 60
    const middle = Number.parseFloat(edges()[3] ?? edges()[1]!)
    const row = cover().getBoundingClientRect()
    expect(middle).toBeGreaterThan(5)
    expect(middle).toBeLessThan((row.width * 2) / 3)

    page
      .getByRole(role, { name: 'Week' })
      .element()
      .dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await vi.waitFor(() => expect(cover().getAnimations()[0]).not.toBe(first))
    const [second] = cover().getAnimations()
    second!.pause()
    second!.currentTime = 0
    expect(Number.parseFloat(edges()[3] ?? edges()[1]!)).toBeCloseTo(middle, 0)
    second!.finish()
    isOver('Week')
  })
})

test('all three work by keyboard', async () => {
  await render(
    <>
      <Tabs label="Runs" tabs={tabs} />
      <SegmentedControl aria-label="Show" defaultValue="week" options={options} />
      <Accordion label="More" sections={sections} />
    </>,
  )
  await userEvent.keyboard('{Tab}{ArrowRight}')
  await expect.element(page.getByRole('tabpanel')).toHaveTextContent('By month')
  await page.getByRole('radio', { name: 'Week' }).click()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect.element(page.getByRole('radio', { name: 'Year' })).toBeChecked()
  await userEvent.keyboard('{Tab}{Enter}')
  await expect.element(page.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-expanded', 'true')
})

test('an agent finds each by its own name and can work it', async () => {
  const agent = createAgent()
  const changed = vi.fn()
  await render(
    <>
      <Tabs label="Trip" tabs={tabs} onValueChange={changed} />
      <SegmentedControl aria-label="Show runs by" defaultValue="week" options={options} />
      <Accordion label="More" sections={sections.map((one) => ({ ...one, title: `About the ${one.value}` }))} />
    </>,
  )
  // The last one only says what is closed.
  const labels = agent
    .snapshot()
    .filter(({ ref }) => ref !== 'closed')
    .map(({ label }) => label)
  expect(labels).toEqual(expect.arrayContaining(['Trip', 'Show runs by', 'More']))
  expect(new Set(labels).size).toBe(labels.length)
  const done = await agent.act({
    steps: [
      { ref: 'Trip', action: 'setValue', args: ['month'] },
      { ref: 'Show runs by', action: 'setValue', args: ['year'] },
      { ref: 'About the week', action: 'open' },
    ],
  })
  expect(done.error).toBeUndefined()
  expect(changed).toHaveBeenLastCalledWith('month')
  await expect.element(page.getByRole('radio', { name: 'Year' })).toBeChecked()
  await expect.element(page.getByRole('group', { name: 'More' }).getByText('By week')).toBeVisible()
})

test('what a closed section holds can still be found with the browser’s search', async () => {
  await render(<Accordion label="More" sections={sections} />)
  const hidden = page.getByText('By month').element().closest('[hidden]')
  expect(hidden).toHaveAttribute('hidden', 'until-found')
})
