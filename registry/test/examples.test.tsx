// Every example of every component is checked with axe and pictured in both themes. A new component
// joins by having an example.tsx.
import axe from 'axe-core'
import type { ComponentType } from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

const files = import.meta.glob<Record<string, ComponentType>>('../*/example.tsx', { eager: true })

const { innerWidth: width, innerHeight: height } = window
afterEach(() => page.viewport(width, height))

for (const [path, examples] of Object.entries(files)) {
  const component = path.split('/')[1]
  describe(`${component} examples`, () => {
    for (const [name, Example] of Object.entries(examples)) {
      test.each(['light', 'dark'])(`${name} in %s`, async (theme) => {
        // An earlier test can leave the mouse where the example will be, which pictures it hovered.
        await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
        document.documentElement.className = theme
        await render(
          <main data-testid="example" className="flex flex-wrap items-center gap-3 bg-page p-6">
            <Example />
          </main>,
        )
        // A picture ends where the window does, so a tall example needs a taller window.
        const height = Math.ceil(page.getByTestId('example').element().getBoundingClientRect().bottom)
        if (height > innerHeight) await page.viewport(innerWidth, height)
        const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(', ')}`)).toEqual([])
        await expect.element(page.getByTestId('example')).toMatchScreenshot(`${component}-${name}-${theme}`)
      })
    }
  })
}
