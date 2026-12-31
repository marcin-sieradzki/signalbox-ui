// The pieces that show something: most are covered by their examples. This holds what a picture can't show.
import { createAgent } from '@ui-sdk/react/agent'
import { toast as uiSdkToast } from '@ui-sdk/react/toast'
import axe from 'axe-core'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Alert } from '@/components/ui/alert'
import { Avatar, initials } from '@/components/ui/avatar'
import { StatusShape } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { toast, Toasts } from '@/components/ui/toast'

import { AnActionInEachRow, NumbersAtTheEnd } from '../table/example.tsx'
import { TwoMessages } from './example.tsx'

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
afterEach(async () => {
  uiSdkToast.dismiss()
  await motion('reduce')
  document.documentElement.className = ''
  document.body.className = ''
})

describe('Toast', () => {
  const spoken = () => [...document.querySelectorAll('[aria-live]')].map((one) => one.textContent).join(' ')

  test('is read out, and leaves the focus where it was', async () => {
    await render(<TwoMessages />)
    await userEvent.keyboard('{Tab}{Enter}')
    await expect.element(page.getByText('Six invites sent', { exact: true }).first()).toBeVisible()
    await vi.waitFor(() => expect(spoken()).toContain('Six invites sent'))
    await expect.element(page.getByRole('button', { name: 'Send invites' })).toHaveFocus()
  })

  test('can be reached and closed by keyboard, and gives the focus back', async () => {
    await render(<TwoMessages />)
    await userEvent.keyboard('{Tab}{Enter}{F6}')
    const region = page.getByRole('region', { name: 'Messages' })
    await vi.waitFor(() => expect(region.element().contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('button', { name: /^Close message/ })).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Send invites' })).toHaveFocus()
  })

  test('goes by itself, unless there is something to do', async () => {
    vi.useFakeTimers()
    try {
      await render(<Toasts />)
      toast({ title: 'Sent' })
      toast({ title: 'Held', action: { label: 'Release', onPress: () => {} } })
      await vi.advanceTimersByTimeAsync(1000)
      expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(2)
      await vi.advanceTimersByTimeAsync(20_000)
      const left = [...document.querySelectorAll('[data-slot="toast"]')]
      expect(left.map((one) => one.textContent)).toEqual([expect.stringContaining('Held')])
    } finally {
      vi.useRealTimers()
    }
  })

  test('its action runs, and one that fails keeps the message', async () => {
    const undo = vi.fn().mockRejectedValueOnce(new Error('No')).mockResolvedValueOnce(undefined)
    await render(<Toasts />)
    toast({ title: 'Deleted', action: { label: 'Undo', onPress: undo } })
    await page.getByRole('button', { name: 'Undo' }).click()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect.element(page.getByRole('button', { name: /^Close message/ })).not.toBeInTheDocument()
    expect(undo).toHaveBeenCalledTimes(2)
  })

  test.each(['light', 'dark'])('two of them in %s', async (theme) => {
    await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
    document.documentElement.className = theme
    document.body.className = 'bg-page'
    await render(<TwoMessages />)
    ;(page.getByRole('button', { name: 'Send invites' }).element() as HTMLElement).click()
    ;(page.getByRole('button', { name: 'Hold run' }).element() as HTMLElement).click()
    await expect.element(page.getByRole('button', { name: 'Release' })).toBeVisible()
    const [upper, lower] = [...document.querySelectorAll('[data-slot="toast"]')]
      .map((one) => one.getBoundingClientRect())
      .sort((a, b) => a.top - b.top)
    expect(lower!.top - upper!.bottom).toBeCloseTo(8, 0)
    const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(', ')}`)).toEqual([])
    await expect.element(page.getByRole('region', { name: 'Messages' })).toMatchScreenshot(`Toasts-${theme}`)
  })
})

test('an agent can tell the messages apart', async () => {
  const agent = createAgent()
  await render(<Toasts />)
  toast({ title: 'Sent' })
  toast({ title: 'Saved' })
  await expect.element(page.getByText('Saved', { exact: true }).first()).toBeVisible()
  const labels = agent.snapshot().flatMap(({ component, label }) => (component === 'button' ? [label] : []))
  expect(labels.toSorted()).toEqual(['Close message: Saved', 'Close message: Sent'])
})

test('the six shapes differ without their colour', async () => {
  const states = ['planned', 'running', 'waiting', 'done', 'skipped', 'failed'] as const
  await render(states.map((status) => <StatusShape key={status} status={status} />))
  const paths = [...document.querySelectorAll('svg path')].map((path) => path.getAttribute('d'))
  expect(new Set(paths).size).toBe(6)
})

test('a problem is read out at once, and good news waits', async () => {
  await render(
    <>
      <Alert kind="problem" title="Stopped" />
      <Alert kind="done" title="Finished" />
    </>,
  )
  const roleOf = (text: string) => page.getByText(text).element().closest('[role]')?.getAttribute('role')
  expect(roleOf('Stopped')).toBe('alert')
  expect(roleOf('Finished')).toBe('status')
})

test.each([
  ['Anna Holm', 'AH'],
  ['Jonas', 'JO'],
  ['  maria del  carmen ', 'MC'],
  ['Élodie', 'ÉL'],
  ['李', '李'],
  ['👩‍🚀 Mae', '👩‍🚀M'],
  ['', ''],
])('the letters for "%s" are "%s"', (name, letters) => expect(initials(name)).toBe(letters))

test('an Avatar says the name, unless it stands beside it', async () => {
  await render(
    <>
      <Avatar name="Anna Holm" />
      <Avatar name="Jonas" nameIsBeside />
    </>,
  )
  await expect.element(page.getByRole('img')).toHaveAccessibleName('Anna Holm')
})

test('a Progress says how far it is, or that nobody knows', async () => {
  const { rerender } = await render(<Progress value={40}>Sending</Progress>)
  const bar = page.getByRole('progressbar', { name: 'Sending' })
  await expect.element(bar).toHaveAttribute('aria-valuenow', '40')
  await rerender(<Progress value={null}>Sending</Progress>)
  await expect.element(bar).not.toHaveAttribute('aria-valuenow')
})

test('what loads moves only for a person who has not asked for less motion', async () => {
  await render(
    <>
      <Skeleton label="Loading" />
      <Progress value={null}>Asking</Progress>
    </>,
  )
  const moving = () => document.getAnimations().filter((one) => (one as CSSAnimation).animationName === 'sweep').length
  expect(moving()).toBe(0)
  await motion('no-preference')
  await vi.waitFor(() => expect(moving()).toBe(10))
})

test('an agent sees no rows in a Table, and finds the button of each by its name', async () => {
  const agent = createAgent()
  await render(
    <>
      <NumbersAtTheEnd />
      <AnActionInEachRow />
      <Button>Other</Button>
    </>,
  )
  expect(agent.snapshot().map(({ label }) => label)).toEqual([
    'Open Team trip',
    'Open Weekly report',
    'Open Refund check',
    'Other',
  ])
  expect((await agent.act({ steps: [{ ref: 'Open Refund check', action: 'press' }] })).error).toBeUndefined()
  await expect.element(page.getByText('Opened Refund check')).toBeVisible()
  await expect.element(page.getByRole('rowheader', { name: 'Team trip' }).first()).toBeVisible()
})
