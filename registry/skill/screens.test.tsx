import { createAgent } from '@ui-sdk/react/agent'
import axe from 'axe-core'
import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Refund as Wrong } from './screens/approval/before'
import { Refund } from './screens/approval/after'
import { Invoices as WrongList } from './screens/list/before'
import { Invoices } from './screens/list/after'

const invoices = [
  { id: '1', customer: 'Anna Berg', amount: '€40' },
  { id: '2', customer: 'Jonas Lind', amount: '€1,200' },
]
const press = (agent: ReturnType<typeof createAgent>, name: RegExp) => {
  const found = agent.snapshot().filter(({ label = '', actions }) => name.test(label) && actions.includes('press'))
  expect(found).toHaveLength(1)
  return agent.act({ steps: [{ ref: found[0]!.ref, action: 'press' }] })
}
const isFine = async () => {
  const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
  expect(violations.map(({ id }) => id)).toEqual([])
}

test('an agent can pay on the wrong screen, and only a person on the right one', async () => {
  const agent = createAgent()
  const wrong = await render(<Wrong />)
  expect((await press(agent, /^OK$/)).ok).toBe(true)
  await wrong.unmount()

  await render(<Refund />)
  await isFine()
  expect((await press(agent, /^Approve/)).ok).toBe(false)
  await page.getByRole('button', { name: /^Approve/ }).click()
  await expect.element(page.getByText('Approved.')).toBeVisible()
})

test('the wrong list says nothing is there while it loads, and the right one says it loads', async () => {
  const load = () => new Promise<typeof invoices>(() => {})
  const wrong = await render(<WrongList load={load} onOpen={() => {}} />)
  await expect.element(page.getByText('Oops, nothing here!')).toBeVisible()
  await wrong.unmount()
  await render(<Invoices load={load} onOpen={() => {}} />)
  await expect.element(page.getByText('Loading the invoices')).toBeInTheDocument()
})

test('the right list says what failed, loads again, and tells its rows apart', async () => {
  let tries = 0
  const load = async () => {
    if ((tries += 1) === 1) throw new Error('Offline')
    return invoices
  }
  const opened: string[] = []
  const agent = createAgent()
  await render(<Invoices load={load} onOpen={(id) => opened.push(id)} />)
  await expect.element(page.getByText("The invoices didn't load")).toBeVisible()
  await isFine()
  await page.getByRole('button', { name: 'Load again' }).click()
  await expect.element(page.getByText('Jonas Lind')).toBeVisible()
  await isFine()
  await press(agent, /Jonas Lind/)
  expect(opened).toEqual(['2'])
  await page.getByLabelText('Customer', { exact: true }).fill('Mia')
  await expect.element(page.getByText('No invoice for "Mia"')).toBeVisible()
  await page.getByRole('button', { name: 'Clear the search' }).click()
  await expect.element(page.getByText('Anna Berg')).toBeVisible()
})
