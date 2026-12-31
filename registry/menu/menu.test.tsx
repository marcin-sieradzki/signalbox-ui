// Menu and Command: two ways to act from a list.
import { createAgent } from '@ui-sdk/react/agent'
import axe from 'axe-core'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Button } from '@/components/ui/button'
import { Command } from '@/components/ui/command'
import { Menu } from '@/components/ui/menu'

import { RunActions } from './example.tsx'

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
afterEach(async () => {
  await motion('reduce')
  document.documentElement.className = ''
  document.body.className = ''
})

const items = [
  { value: 'hold', label: 'Hold run', keywords: ['stop'], shortcut: 'mod+shift+h' },
  { value: 'off', label: 'Switch way', disabled: true },
  {
    label: 'For everyone',
    items: [{ value: 'delete', label: 'Delete run', confirm: 'Deletes Team trip', shortcut: 'mod+shift+d' }],
  },
]
const both = [
  {
    name: 'Menu',
    role: 'menuitem',
    ref: 'Run actions',
    safe: 'press',
    Shown: ({ onAction }: { onAction: (value: string) => unknown }) => (
      <Menu trigger={<Button>Run actions</Button>} items={items} onAction={onAction} />
    ),
    open: () => page.getByRole('button', { name: 'Run actions' }).click(),
  },
  {
    name: 'Command',
    role: 'option',
    ref: 'Find a command',
    safe: 'run',
    Shown: ({ onAction }: { onAction: (value: string) => unknown }) => (
      <Command label="Find a command" items={items} onAction={onAction} />
    ),
    open: () => page.getByRole('combobox').click(),
  },
] as const

describe.each(both)('$name', ({ role, ref, safe, Shown, open }) => {
  const item = (name: string | RegExp) => page.getByRole(role, { name })

  test('runs what is chosen, and nothing that is off', async () => {
    const did = vi.fn()
    await render(<Shown onAction={did} />)
    await open()
    await item(/Switch way/).click({ force: true })
    expect(did).not.toHaveBeenCalled()
    await item(/Hold run/).click()
    expect(did.mock.calls).toEqual([['hold']])
  })

  test('its keys work from the page', async () => {
    const did = vi.fn()
    await render(<Shown onAction={did} />)
    await userEvent.keyboard('{Control>}{Shift>}h{/Shift}{/Control}')
    expect(did.mock.calls).toEqual([['hold']])
  })

  test('shows that work goes on, and what went wrong', async () => {
    let fail!: (error: Error) => void
    const did = vi.fn(() => new Promise((_, reject) => (fail = reject)))
    await render(<Shown onAction={did} />)
    await open()
    await item(/Hold run/).click()
    await expect.element(item(/Hold run/)).toHaveAttribute('aria-busy', 'true')
    fail(new Error('The run has ended.'))
    await expect.element(page.getByText('The run has ended.')).toBeVisible()
  })

  test('an agent can do what is safe, and only a person the rest', async () => {
    const did = vi.fn()
    const agent = createAgent()
    await render(<Shown onAction={did} />)
    expect(agent.snapshot().filter(({ label }) => label === ref).length).toBeGreaterThan(0)
    expect((await agent.act({ steps: [{ ref, action: safe, args: ['Hold run'] }] })).error).toBeUndefined()
    // A risky action in the list doesn't make the others risky, open or closed.
    await open()
    expect((await agent.act({ steps: [{ ref, action: safe, args: ['Hold run'] }] })).error).toBeUndefined()
    expect(did.mock.calls).toEqual([['hold'], ['hold']])
    for (const action of ['press', 'select', 'run']) {
      for (const name of ['Delete run', 'delete']) {
        await agent.act({ steps: [{ ref, action, args: [name] }] })
        await agent.act({ steps: [{ ref: name, action }] })
      }
    }
    // Nor by moving to it first, and then running what it is on.
    await agent.act({ steps: [{ ref, action: 'setValue', args: ['delete'] }] })
    await agent.act({ steps: [{ ref, action: 'run' }] })
    expect(did).not.toHaveBeenCalledWith('delete')
    const asked = vi.fn<(question: string) => boolean>(() => true)
    const asking = createAgent({ allow: (step) => (step.confirm ? asked(step.confirm) : true) })
    await asking.act({ steps: [{ ref, action: safe, args: ['Delete run'] }] })
    expect(asked).toHaveBeenCalledWith('Deletes Team trip')
    expect(did).toHaveBeenLastCalledWith('delete')
  })
})

test('a Menu works by keyboard and gives the focus back', async () => {
  const did = vi.fn()
  await render(<Menu trigger={<Button>Run actions</Button>} items={items} onAction={did} />)
  await userEvent.keyboard('{Tab}{Enter}')
  await expect.element(page.getByRole('menuitem', { name: /Hold run/ })).toHaveFocus()
  await userEvent.keyboard('d')
  await expect.element(page.getByRole('menuitem', { name: 'Delete run' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(did.mock.calls).toEqual([['delete']])
  await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  await expect.element(page.getByRole('button')).toHaveFocus()
})

test.each(['light', 'dark'])('an open Menu in %s', async (theme) => {
  await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
  document.documentElement.className = theme
  document.body.className = 'bg-page'
  await render(<RunActions />)
  await userEvent.keyboard('{Tab}{Enter}')
  await expect.element(page.getByRole('menu')).toBeVisible()
  const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(', ')}`)).toEqual([])
  await expect.element(page.getByRole('menu')).toMatchScreenshot(`Menu-open-${theme}`)
})

test('a Menu moves only for a person who has not asked for less motion', async () => {
  await render(<RunActions />)
  const opener = page.getByRole('button').element() as HTMLElement
  opener.click()
  await expect.element(page.getByRole('menu')).toBeVisible()
  expect(page.getByRole('menu').element().getAnimations()).toHaveLength(0)
  await userEvent.keyboard('{Escape}')
  await motion('no-preference')
  opener.click()
  await vi.waitFor(() => expect(page.getByRole('menu').element().getAnimations().length).toBeGreaterThan(0))
})

test('Command filters by name and by other words, and says when nothing matches', async () => {
  const did = vi.fn()
  await render(<Command label="Find a command" items={items} onAction={did} />)
  const search = page.getByRole('combobox', { name: 'Find a command' })
  await search.fill('stop')
  await expect.element(page.getByRole('option', { name: /Hold run/ })).toBeVisible()
  expect(page.getByRole('option').elements()).toHaveLength(1)
  // Focus stays in the search, so the row it is on has an edge.
  expect(getComputedStyle(page.getByRole('option').element()).outlineStyle).toBe('solid')
  await userEvent.keyboard('{Enter}')
  expect(did.mock.calls).toEqual([['hold']])
  await search.fill('zzz')
  await expect.element(page.getByText('Nothing matches. Try another word.')).toBeVisible()
  expect(page.getByRole('option').elements()).toHaveLength(0)
})
