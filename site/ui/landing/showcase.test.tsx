// The first thing on the landing page has to work for real, as what it shows does in an app.
import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Showcase } from './showcase'

test('the sample form, dialog and menu work', async () => {
  await render(<Showcase />)
  await page.getByRole('button', { name: 'Send invite', exact: true }).click()
  await expect.element(page.getByText('A sample: nobody gets an email.')).toBeVisible()
  await page.getByRole('button', { name: 'Preview' }).click()
  await expect.element(page.getByRole('dialog', { name: 'You are invited' })).toBeVisible()
  await page.getByRole('button', { name: 'Close preview' }).click()
  await page.getByRole('button', { name: 'Manage team' }).click()
  await page.getByRole('menuitem', { name: 'Copy invite link' }).click()
  await expect.element(page.getByText('Link copied')).toBeVisible()
})
