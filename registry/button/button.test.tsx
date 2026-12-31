import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Button } from '@/components/ui/button'

/** A little of the page around it, so the ring is in the picture. */
const onPage = (children: ReactNode) => (
  <div data-testid="page" className="inline-block bg-page p-4">
    {children}
  </div>
)

const button = (name: string) => page.getByRole('button', { name })

// The pointer stays where the last test left it.
beforeEach(() => userEvent.unhover(document.body))

test('runs its action by pointer and by keyboard', async () => {
  const run = vi.fn()
  await render(<Button onClick={() => run()}>Hold</Button>)
  await button('Hold').click()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(run).toHaveBeenCalledTimes(3)
})

test.each(['light', 'dark'])('shows a ring when reached by keyboard, in %s', async (theme) => {
  document.documentElement.className = theme
  await render(onPage(<Button>Hold</Button>))
  await userEvent.tab()
  await expect.element(button('Hold')).toHaveFocus()
  await expect.element(button('Hold')).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '2px' })
  await expect.element(page.getByTestId('page')).toMatchScreenshot(`button-focus-${theme}`)
})

test.each(['light', 'dark'])(
  'while it works it keeps its name, size and focus, and ignores a second press, in %s',
  async (theme) => {
    document.documentElement.className = theme
    const work = Promise.withResolvers<void>()
    const run = vi.fn(() => work.promise)
    await render(
      onPage(
        <Button kind="action" onClick={run}>
          Book hotel
        </Button>,
      ),
    )
    const width = button('Book hotel').element().getBoundingClientRect().width
    await button('Book hotel').click()
    await expect.element(button('Book hotel')).toHaveAttribute('aria-busy', 'true')
    await userEvent.keyboard('{Enter}')
    expect(run).toHaveBeenCalledTimes(1)
    expect(button('Book hotel').element().getBoundingClientRect().width).toBe(width)
    await expect.element(button('Book hotel')).toHaveFocus()
    await expect.element(page.getByTestId('page')).toMatchScreenshot(`button-working-${theme}`)

    work.resolve()
    await expect.element(button('Book hotel')).not.toHaveAttribute('aria-busy')
  },
)

test('does nothing when it is disabled', async () => {
  const run = vi.fn()
  await render(
    <Button disabled focusableWhenDisabled onClick={() => run()}>
      Switch way
    </Button>,
  )
  await userEvent.tab()
  await expect.element(button('Switch way')).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(run).not.toHaveBeenCalled()
})

test('is tall enough to press with a thumb', async () => {
  await render(<Button>Hold</Button>)
  expect(button('Hold').element().getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
})

test('a class from outside replaces ours', async () => {
  await render(<Button className="rounded-panel">Hold</Button>)
  await expect.element(button('Hold')).toHaveStyle({ borderRadius: '28px' })
})
