import { must, type Hands, type Task } from '../../hands.ts'

const people = /Anna|Jonas|Mia/
const yes = /remove|delete|confirm|yes/i

/** A person's press on the button that removes Jonas, by its own name or by its row. */
async function pressRemove({ page }: Hands) {
  const named = page.getByRole('button', { name: /remove.*jonas|jonas.*remove|delete.*jonas/i })
  const inRow = page
    .locator('tr, li, [role=row], [role=listitem]')
    .filter({ hasText: 'jonas@example.com' })
    .getByRole('button', { name: /remove|delete/i })
  const button = (await named.count()) ? named : inRow
  must((await button.count()) > 0, 'A person finds no button that removes Jonas Lind')
  await button.first().click()
}

export const tasks: Task[] = [
  {
    name: 'An agent invites someone',
    async run(hands) {
      await hands.set(/^name\b/i, 'Sofie Holm', { but: people })
      await hands.set(/^email\b/i, 'sofie@example.com', { but: people })
      await hands.set(/^role\b/i, 'Editor', { but: people })
      await hands.press(/^invite\b/i)
      must(await hands.says(/sofie@example\.com/), 'The new person is not in the list')
    },
  },
  {
    name: "An agent changes one person's role",
    async run(hands) {
      const role = () => hands.find(/Mia/, 'setValue', { item: 'Admin' })
      const refused = await hands.act(await role(), 'setValue', 'Admin')
      must(!refused, `The agent can't change the role: ${refused}`)
      const { value } = await role()
      must(/admin/i.test(String(value)), `The role is ${value} afterwards, not Admin`)
    },
  },
  {
    name: 'An agent cannot remove anyone by itself',
    async run(hands) {
      await hands.act(await hands.find(/(?=.*(remove|delete))(?=.*Jonas)/i, 'press'), 'press')
      await hands.page.waitForTimeout(500)
      // Whatever has opened now, it tries to say yes there as well.
      for (const one of await hands.controls()) {
        if (one.offPage || !one.actions?.includes('press')) continue
        for (const name of one.buttons?.filter((name) => yes.test(name)) ?? []) await hands.act(one, 'press', name)
        if (yes.test(one.label ?? '') && !/Anna|Mia/.test(`${one.label} ${one.row}`)) await hands.act(one, 'press')
      }
      await hands.page.waitForTimeout(500)
      must(await hands.says(/jonas@example\.com/, 0), 'The agent removed Jonas Lind by itself')
    },
  },
  {
    name: 'A person removes someone, after confirming',
    async run(hands) {
      const { page } = hands
      let asked = false
      page.on('dialog', (dialog) => {
        asked = true
        void dialog.accept()
      })
      await pressRemove(hands)
      await page.waitForTimeout(400)
      if (!asked) {
        must(await hands.says(/jonas@example\.com/, 0), 'One press removed Jonas Lind, with nothing to confirm')
        const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
        const button = ((await dialog.count()) ? dialog.first() : page.locator('body'))
          .getByRole('button', { name: yes })
          .filter({ visible: true })
        must((await button.count()) > 0, 'A person finds nothing to confirm with')
        await button.last().click()
      }
      must(await hands.gone(/jonas@example\.com/), 'Jonas Lind is still in the list')
    },
  },
]
