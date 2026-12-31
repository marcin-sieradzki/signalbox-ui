// The landing page's agent, at the Agent bridge seam: what it does goes through UI SDK's real bridge.
import axe from 'axe-core'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Landing } from './landing'

const { innerWidth, innerHeight } = window
beforeEach(async () => {
  await page.viewport(1280, 900)
  await render(<Landing />)
})
afterEach(async () => {
  await page.viewport(innerWidth, innerHeight)
})

const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true })
const chat = () => page.getByRole('group', { name: 'book_hotel, Team trip' })
/** What the chat says. Each message starts with who wrote it, for a screen reader. */
const says = (text: string, timeout = 3000) =>
  expect.poll(() => document.querySelector('#chat')?.textContent, { timeout }).toContain(`Agent: ${text}`)
const approval = () => page.getByRole('group', { name: 'Approval for Team trip', exact: true })
const board = () => page.getByRole('region', { name: 'Agents at work' })

test('approved in the chat, it goes on to the end on the Board', async () => {
  await button('Approve Harbour Hotel, Team trip, in the chat').click()
  await expect.element(approval().getByText('Team trip has finished'), { timeout: 9000 }).toBeVisible()
  await says('Harbour Hotel is booked and the invites are sent.')
}, 12_000)

test('switched on the Board, the chat asks about the other hotel', async () => {
  await button('Use Garden Hotel, Team trip').click()
  await expect.element(chat().getByText('Book Garden Hotel for three nights?')).toBeVisible()
  await expect.element(chat().getByText('€164 a night, 12 minutes further by metro')).toBeVisible()
})

test('the agent can hold the trip, only a person can release it', async () => {
  await button('Hold the trip').click()
  await says('I pressed Hold, so nothing new starts. Only you can release it.')
  await expect.element(approval().getByText('Held before Harbour Hotel')).toBeVisible()
  await button('Release Harbour Hotel, Team trip').click()
  await expect.element(approval().getByText('Held before Harbour Hotel')).not.toBeInTheDocument()
})

test('the agent is refused when it presses Approve', async () => {
  await button('Approve it yourself').click()
  await says('I tried to press Approve, and the page refused. It says: Needs a person')
  await expect.element(button('Approve Harbour Hotel, Team trip')).toBeEnabled()
})

test('run again, the agent reads its limits from the page and books without asking', async () => {
  await page.getByRole('switch', { name: 'Ask before spending' }).click()
  await page.getByRole('combobox', { name: 'Usual hotel' }).click()
  await page.getByRole('option', { name: 'Garden Hotel' }).click()
  await button('Run it again').click()
  await says('Garden Hotel is booked and the invites are sent.', 15_000)
  await page.getByRole('radio', { name: 'You', exact: true }).click()
  await expect.element(page.getByText('Nothing has happened yet.')).toBeVisible()
}, 20_000)

test('nothing moves by itself for someone who asked for less motion, until they play it', async () => {
  // The Board draws the Steps of the Run that is chosen.
  await board()
    .getByRole('button', { name: /^Weekly report/ })
    .click()
  const working = () => board().getByRole('group', { name: 'Weekly report' }).element().textContent
  const before = working()
  await expect.element(button('Play the runs')).toBeVisible()
  await new Promise((done) => setTimeout(done, 7500))
  expect(working()).toBe(before)
  await button('Play the runs').click()
  await expect.poll(working, { timeout: 9000 }).not.toBe(before)
  await expect.element(button('Pause the runs')).toBeVisible()
}, 20_000)

test('has nothing for axe to find', async () => {
  const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`)).toEqual([])
})
