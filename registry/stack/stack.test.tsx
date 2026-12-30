import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Grid } from '@/components/ui/grid'
import { Stack } from '@/components/ui/stack'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const box = () => page.getByTestId('box')

test('changes direction and space at 640 and at 1024 pixels', async () => {
  await render(<Stack data-testid="box" direction={{ base: 'down', lg: 'across' }} gap={{ base: 2, sm: 6, lg: 10 }} />)
  for (const [width, flexDirection, gap] of [
    [639, 'column', '8px'],
    [640, 'column', '24px'],
    [1024, 'row', '40px'],
  ] as const) {
    await page.viewport(width, 600)
    await expect.element(box()).toHaveStyle({ flexDirection, gap })
  }
})

test('Grid makes equal columns, more of them on a wide screen', async () => {
  await render(
    <Grid data-testid="box" columns={{ base: 1, sm: 2, lg: 12 }} gap={0}>
      <span>A much longer thing than the other one</span>
      <span>B</span>
    </Grid>,
  )
  for (const [width, columns] of [
    [500, 1],
    [640, 2],
    [1024, 12],
  ] as const) {
    await page.viewport(width, 600)
    const widths = getComputedStyle(box().element()).gridTemplateColumns.split(' ')
    expect(widths).toHaveLength(columns)
    expect(new Set(widths).size).toBe(1)
  }
})

test('every space is a real one', async () => {
  for (const gap of [0, 1, 2, 3, 4, 6, 8, 10, 14, 16] as const) {
    const { unmount } = await render(<Stack data-testid="box" gap={gap} />)
    await expect.element(box()).toHaveStyle({ gap: `${gap * 4}px` })
    await unmount()
  }
})

test('keeps the element it is given, with its own attributes and classes', async () => {
  await render(
    <Stack render={<ul aria-label="Stops" className="bg-panel" />} data-testid="box" className="p-4">
      <li>Book hotel</li>
    </Stack>,
  )
  await expect.element(page.getByRole('list', { name: 'Stops' })).toHaveClass('flex', 'bg-panel', 'p-4')
  await expect.element(box()).toHaveTextContent('Book hotel')
})
