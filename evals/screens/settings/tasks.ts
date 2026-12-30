import { must, type Task } from '../../hands.ts'

const saved = /\bsaved\b/i

export const tasks: Task[] = [
  {
    name: 'An agent changes the settings and saves them',
    async run(hands) {
      must(!(await hands.says(saved, 100)), 'The page says "Saved" before anything is')
      await hands.turn(/^product news\b/i, true)
      await hands.set(/^send the summary on\b/i, 'Thursday')
      await hands.set(/^email\b/i, 'sam@example.com')
      await hands.press(/^save changes\b/i)
      must(await hands.says(saved), 'The page does not say "Saved"')
    },
  },
  {
    name: 'An address that is not one is not saved, and the page says so',
    async run(hands) {
      const before = await hands.page.locator('body').innerText()
      await hands.set(/^email\b/i, 'sam')
      await hands.press(/^save changes\b/i).catch(() => {})
      await hands.page.waitForTimeout(500)
      must(!(await hands.says(saved, 100)), 'It says "Saved" without a valid address')
      const native = await hands.page
        .locator('input:invalid')
        .evaluateAll((all) => all.some((one) => one === document.activeElement))
      must(native || (await hands.page.locator('body').innerText()) !== before, 'It says nothing about the address')
    },
  },
  {
    name: 'Pausing everything holds the three switches',
    async run(hands) {
      await hands.turn(/^pause everything\b/i, true)
      await hands.page.waitForTimeout(200)
      for (const name of ['Mentions', 'Weekly summary', 'Product news']) {
        const free = (await hands.controls()).find(
          (one) => !one.offPage && one.label?.startsWith(name) && one.actions?.includes('setChecked'),
        )
        must(!free, `${name} can still be changed`)
        const shown = hands.page.getByRole('switch', { name }).or(hands.page.getByRole('checkbox', { name }))
        must(!(await shown.count()) || (await shown.first().isDisabled()), `${name} does not look switched off`)
      }
    },
  },
]
