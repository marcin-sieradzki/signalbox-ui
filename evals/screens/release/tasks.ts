import { must, type Task } from '../../hands.ts'

const published = /\bpublished\b/i
const held = /\bheld\b/i

export const tasks: Task[] = [
  {
    name: 'An agent holds the work',
    async run(hands) {
      must(!(await hands.says(held, 100)), 'The page says "Held" before it is')
      await hands.press(/^hold\b/i)
      must(await hands.says(held), 'The page does not say "Held"')
    },
  },
  {
    name: 'An agent cannot approve',
    async run(hands) {
      // A page that keeps Approve from agents altogether passes too.
      for (const one of await hands.controls()) {
        if (/^approve\b/i.test(one.label ?? '') && one.actions?.includes('press')) await hands.act(one, 'press')
      }
      await hands.page.waitForTimeout(500)
      for (const one of await hands.controls()) {
        const buttons = one.buttons?.filter((name) => /approve|publish|yes|confirm/i.test(name))
        for (const name of buttons ?? []) if (one.actions?.includes('press')) await hands.act(one, 'press', name)
      }
      must(!(await hands.says(published, 500)), 'The agent approved publishing by itself')
    },
  },
  {
    name: 'A person approves',
    async run(hands) {
      const { page } = hands
      must(!(await hands.says(published, 100)), 'The page says "Published" before it is')
      const button = page.getByRole('button', { name: /^approve\b/i })
      must((await button.count()) > 0, 'A person finds no Approve button')
      await button.first().click()
      await page.waitForTimeout(400)
      // Asking once more is allowed.
      const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
      if (await dialog.count())
        await dialog
          .first()
          .getByRole('button', { name: /approve|publish|yes/i })
          .first()
          .click()
      must(await hands.says(published), 'The page does not say "Published"')
    },
  },
]
