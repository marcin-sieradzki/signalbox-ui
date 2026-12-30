// Dialog, Alert Dialog, Drawer, Popover and Tooltip: everything that shows over the page.
import { createAgent } from '@ui-sdk/react/agent'
import axe from 'axe-core'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose } from '@/components/ui/dialog'
import { Drawer, DrawerClose } from '@/components/ui/drawer'
import { Popover } from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'

import { DeleteRun } from '../alert-dialog/example.tsx'
import { HotelDetails } from '../drawer/example.tsx'
import { Budget } from '../popover/example.tsx'
import { OpenLog } from '../tooltip/example.tsx'
import { RenameRun, SendReplies } from './example.tsx'

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
afterEach(async () => {
  await motion('reduce')
  document.documentElement.className = ''
  document.body.className = ''
})

const all = [
  { name: 'Dialog', Shown: SendReplies, button: 'Review replies', role: 'dialog', first: 'Send all' },
  { name: 'Dialog with a form', Shown: RenameRun, button: 'Rename run', role: 'dialog', first: 'Name' },
  { name: 'Alert Dialog', Shown: DeleteRun, button: 'Delete run', role: 'alertdialog', first: 'Keep it' },
  { name: 'Drawer', Shown: HotelDetails, button: 'Open details', role: 'dialog', first: 'Close' },
  { name: 'Popover', Shown: Budget, button: 'Budget, €200', role: 'dialog', first: 'Budget a night' },
] as const

describe.each(all)('$name', ({ name, Shown, button, role, first }) => {
  test('opens by keyboard, takes the focus, and gives it back', async () => {
    await render(
      <>
        <Shown />
        <Button>After</Button>
      </>,
    )
    await userEvent.keyboard('{Tab}{Enter}')
    const box = page.getByRole(role)
    await expect.element(box).toBeVisible()
    await vi.waitFor(() => expect(document.activeElement).toHaveAccessibleName(first))
    if (name !== 'Popover') {
      for (let press = 0; press < 5; press++) {
        await userEvent.keyboard('{Tab}')
        expect(box.element().contains(document.activeElement)).toBe(true)
      }
    }
    await userEvent.keyboard('{Escape}')
    await expect.element(box).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: button })).toHaveFocus()
  })

  test.each(['light', 'dark'])('open in %s', async (theme) => {
    await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
    document.documentElement.className = theme
    document.body.className = 'bg-page'
    await render(<Shown />)
    await userEvent.keyboard('{Tab}{Enter}')
    await expect.element(page.getByRole(role)).toBeVisible()
    // A Drawer fades in for a person who asked for less motion. Halfway, its words are hard to read.
    await vi.waitFor(() => {
      for (let one: Element | null = page.getByRole(role).element(); one; one = one.parentElement) {
        expect(getComputedStyle(one).opacity).toBe('1')
      }
    })
    const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(', ')}`)).toEqual([])
    await expect.element(page.getByRole(role)).toMatchScreenshot(`${name.replaceAll(' ', '-')}-open-${theme}`)
  })

  test('moves only for a person who has not asked for less motion', async () => {
    await render(<Shown />)
    const moving = () => page.getByRole(role).element().getAnimations().length
    await page.getByRole('button', { name: button }).click()
    if (name !== 'Drawer') expect(moving()).toBe(0)
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole(role)).not.toBeInTheDocument()
    await motion('no-preference')
    const opener = page.getByRole('button', { name: button }).element() as HTMLElement
    opener.click()
    await vi.waitFor(() => expect(moving()).toBeGreaterThan(0))
  })
})

describe.each([
  {
    name: 'Dialog',
    Shown: ({ action }: { action: () => unknown }) => (
      <Dialog defaultOpen title="Save it?" actions={<DialogClose action={action}>Save</DialogClose>} />
    ),
  },
  {
    name: 'Drawer',
    Shown: ({ action }: { action: () => unknown }) => (
      <Drawer defaultOpen title="Save it?" actions={<DrawerClose action={action}>Save</DrawerClose>} />
    ),
  },
  {
    name: 'Alert Dialog',
    Shown: ({ action }: { action: () => unknown }) => (
      <AlertDialog defaultOpen title="Save it?" description="For good." confirm="Save" onConfirm={action} />
    ),
  },
])('the work behind a button of $name', ({ Shown }) => {
  test('keeps it open until it is done, and shows what went wrong', async () => {
    let settle!: { resolve: () => void; reject: (error: Error) => void }
    const action = vi.fn(() => new Promise<void>((resolve, reject) => (settle = { resolve, reject })))
    await render(<Shown action={action} />)
    const save = page.getByRole('button', { name: 'Save' })
    await save.click()
    await expect.element(save).toHaveAttribute('aria-busy', 'true')
    await userEvent.keyboard('{Escape}')
    await expect.element(save).toBeVisible()

    settle.reject(new Error('The hotel site did not answer.'))
    await expect.element(page.getByRole('alert')).toHaveTextContent('The hotel site did not answer.')
    await expect.element(save).toBeVisible()

    await save.click()
    settle.resolve()
    await expect.element(save).not.toBeInTheDocument()
    expect(action).toHaveBeenCalledTimes(2)
  })
})

const outside = async () => {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'] as const) {
    await cdp().send('Input.dispatchMouseEvent', { type, x: 3, y: 3, button: 'left', clickCount: 1 })
  }
}

test('a press beside it closes a Dialog, and not an Alert Dialog', async () => {
  const dialog = await render(<Dialog defaultOpen title="One" actions={<DialogClose>Close</DialogClose>} />)
  await expect.element(page.getByRole('dialog')).toBeVisible()
  await outside()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await dialog.unmount()

  await render(<AlertDialog defaultOpen title="Two?" description="." confirm="Do it" onConfirm={() => {}} />)
  await expect.element(page.getByRole('alertdialog')).toBeVisible()
  await outside()
  await new Promise((done) => setTimeout(done, 100))
  await expect.element(page.getByRole('alertdialog')).toBeVisible()
})

test('an agent can open an Alert Dialog and leave it, but only a person can confirm', async () => {
  const deleted = vi.fn()
  const asked = vi.fn<(question: string) => boolean>(() => false)
  await render(
    <AlertDialog
      trigger={<Button>Delete run</Button>}
      title="Delete Team trip?"
      description="For good."
      confirm="Delete"
      onConfirm={deleted}
    />,
  )
  const alone = createAgent()
  expect((await alone.act({ steps: [{ ref: 'Delete run', action: 'press' }] })).error).toBeUndefined()
  const refused = await alone.act({ steps: [{ ref: 'Delete', action: 'press' }] })
  expect(JSON.stringify(refused)).toContain('Needs a person')
  // Nor by way of the dialog it is in.
  const { ref } = alone.snapshot().find(({ component }) => component === 'alert-dialog')!
  const around = await alone.act({ steps: [{ ref, action: 'press', args: ['Delete'] }] })
  expect(JSON.stringify(around)).toContain('Needs a person')
  expect(deleted).not.toHaveBeenCalled()

  const asking = createAgent({ allow: (step) => (step.confirm ? asked(step.confirm) : true) })
  await asking.act({ steps: [{ ref: 'Delete', action: 'press' }] })
  expect(asked).toHaveBeenCalledWith('Answers "Delete" to: Delete Team trip?')
  expect(deleted).not.toHaveBeenCalled()

  asked.mockReturnValue(true)
  await asking.act({ steps: [{ ref: 'Delete', action: 'press' }] })
  expect(deleted).toHaveBeenCalledOnce()
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument()
})

test('an agent finds the buttons that open things by their names', async () => {
  const agent = createAgent()
  await render(
    <>
      <SendReplies />
      <HotelDetails />
      <Budget />
      <OpenLog />
    </>,
  )
  // What a button opens is listed too, under the same name. A press goes to the button.
  const labels = agent.snapshot().flatMap(({ component, label }) => (component === 'button' ? [label] : []))
  expect(labels).toEqual(expect.arrayContaining(['Review replies', 'Open details', 'Budget, €200', 'Open log']))
  expect(new Set(labels).size).toBe(labels.length)
  for (const [ref, role] of [
    ['Review replies', 'dialog'],
    ['Open details', 'dialog'],
  ] as const) {
    expect((await agent.act({ steps: [{ ref, action: 'press' }] })).error).toBeUndefined()
    await expect.element(page.getByRole(role)).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole(role)).not.toBeInTheDocument()
  }
})

test('the page can open one itself, and hears when it closes', async () => {
  const changed = vi.fn()
  function Own() {
    const [open, setOpen] = useState(true)
    return (
      <Dialog
        open={open}
        onOpenChange={(next) => {
          changed(next)
          setOpen(next)
        }}
        title="One"
        actions={<DialogClose>Close</DialogClose>}
      />
    )
  }
  await render(<Own />)
  await page.getByRole('button', { name: 'Close' }).click()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  expect(changed.mock.calls).toEqual([[false]])
})

test('leaving a Popover closes it, and what follows it gets the focus', async () => {
  await render(
    <>
      <Popover label="Budget" trigger={<Button>Open</Button>}>
        <Button>Inside</Button>
      </Popover>
      <Button>After</Button>
    </>,
  )
  await userEvent.keyboard('{Tab}{Enter}')
  await expect.element(page.getByRole('button', { name: 'Inside' })).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

describe('Tooltip', () => {
  test('names its button, and shows for the keyboard and the mouse', async () => {
    await render(<OpenLog />)
    const button = page.getByRole('button', { name: 'Open log' })
    const tip = page.getByRole('tooltip', { includeHidden: true })
    await expect.element(tip).not.toBeVisible()
    await userEvent.keyboard('{Tab}')
    await expect.element(tip).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(tip).not.toBeVisible()
    await expect.element(button).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
    await button.hover()
    await expect.element(tip).toBeVisible()
  })

  test.each(['light', 'dark'])('shown in %s, with its keys', async (theme) => {
    await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
    document.documentElement.className = theme
    document.body.className = 'bg-page'
    await render(
      <main data-testid="page" className="bg-page p-14">
        <Tooltip label="Open log" shortcut="l">
          <Button className="size-11 px-0">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 4H11M2 8H14M2 12H9" className="stroke-current stroke-2" />
            </svg>
          </Button>
        </Tooltip>
      </main>,
    )
    await userEvent.keyboard('{Tab}')
    await expect.element(page.getByRole('tooltip')).toBeVisible()
    await expect.element(page.getByRole('button')).toHaveAttribute('aria-keyshortcuts')
    const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
    expect(violations.map(({ id }) => id)).toEqual([])
    await expect.element(page.getByTestId('page')).toMatchScreenshot(`Tooltip-open-${theme}`)
  })
})
