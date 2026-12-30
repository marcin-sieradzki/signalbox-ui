// Select, Combobox and Date Picker: the form components that open over the page.
import { createAgent } from '@ui-sdk/react/agent'
import axe from 'axe-core'
import * as fc from 'fast-check'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Button } from '@/components/ui/button'
import { matches } from '@/components/ui/combobox'
import { DatePicker } from '@/components/ui/date-picker'
import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'

import { City } from '../combobox/example.tsx'
import { ATrip } from '../date-picker/example.tsx'
import { GroupsAndStates, Room } from './example.tsx'

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const { innerWidth, innerHeight } = window
afterEach(async () => {
  await motion('reduce')
  await page.viewport(innerWidth, innerHeight)
  document.documentElement.className = ''
  document.body.className = ''
})

const option = (name: string) => page.getByRole('option', { name, exact: true })
const combobox = (name: string) => page.getByRole('combobox', { name, exact: true })
const textbox = (name: string) => page.getByLabelText(name, { exact: true })
const sent = () => Object.fromEntries(new FormData(document.querySelector('form')!))
const allSent = (name: string) => new FormData(document.querySelector('form')!).getAll(name)

describe('Select', () => {
  test('chooses by keyboard, says it once, and sends it', async () => {
    const onValueChange = vi.fn()
    await render(
      <form>
        <Field label="Room">
          <Select
            name="room"
            onValueChange={onValueChange}
            items={[
              { value: 'quiet', label: 'Quiet side' },
              { value: 'harbour', label: 'Harbour view' },
              { value: 'top', label: 'Top floor', disabled: true },
            ]}
          />
        </Field>
      </form>,
    )
    await expect.element(combobox('Room')).toHaveTextContent('Choose one')
    await userEvent.keyboard('{Tab}{Enter}')
    await expect.element(option('Quiet side')).toBeVisible()
    await expect.element(option('Top floor')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('har{Enter}')
    await expect.element(combobox('Room')).toHaveTextContent('Harbour view')
    await expect.element(combobox('Room')).toHaveFocus()
    expect(onValueChange.mock.calls).toEqual([['harbour']])
    expect(sent()).toEqual({ room: 'harbour' })
  })

  test('is told in words what is wrong, and can be off', async () => {
    await render(<GroupsAndStates />)
    await expect.element(combobox('Leaves from')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(combobox('Leaves from')).toHaveAccessibleDescription('Choose where the trip starts.')
    await expect.element(combobox('Class')).toBeDisabled()
  })
})

describe('Combobox', () => {
  test('Enter takes the first match, though nobody moved to it', async () => {
    await render(
      <form>
        <City />
      </form>,
    )
    await combobox('City').click()
    await userEvent.keyboard('malmo')
    await expect.element(option('Malmö')).toBeVisible()
    await expect.element(option('Oslo')).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    await expect.element(combobox('City')).toHaveValue('Malmö')
    expect(sent()).toEqual({ city: 'mal' })
  })

  test('finds by another name, and says so when nothing matches', async () => {
    await render(<City />)
    await combobox('City').click()
    await userEvent.keyboard('kastrup')
    await expect.element(option('Copenhagen')).toBeVisible()
    await userEvent.keyboard('zzz')
    await expect.element(page.getByText('Nothing matches. Try another word.')).toBeVisible()
  })

  const word = fc.stringMatching(/^[a-zåäöæøéłń]{1,8}$/)
  const label = fc.array(word, { minLength: 1, maxLength: 4 }).map((words) => words.join(' '))

  test('any starts of its words find a choice, in any order and case', () => {
    fc.assert(
      fc.property(
        label,
        fc.array(label, { maxLength: 2 }),
        fc.array(fc.nat(), { minLength: 40, maxLength: 40 }),
        (name, keywords, picks) => {
          const next = () => picks.pop() ?? 0
          const words = [name, ...keywords].flatMap((text) => text.split(' '))
          const query = words
            .map((one) => ({ part: one.slice(0, 1 + (next() % one.length)), order: next() }))
            .sort((a, b) => a.order - b.order)
            .map(({ part }) => (next() % 2 ? part.toUpperCase() : part))
            .join(' ')
          expect(matches({ label: name, keywords }, query)).toBe(true)
          expect(matches({ label: name, keywords }, `  ${query} `)).toBe(true)
        },
      ),
    )
  })

  test('typing more never brings a choice back, and a word nobody has finds nothing', () => {
    fc.assert(
      fc.property(label, label, word, (name, query, more) => {
        if (matches({ label: name }, `${query}${more}`)) expect(matches({ label: name }, query)).toBe(true)
        expect(matches({ label: name }, `${query} 7`)).toBe(false)
      }),
    )
    expect(matches({ label: 'Anything' }, '')).toBe(true)
    expect(matches({ label: 'Ærø' }, 'aero')).toBe(true)
    expect(matches({ label: 'Ærø' }, 'ær')).toBe(true)
  })
})

describe('Date Picker', () => {
  test('takes a typed day, and sends it as plain text', async () => {
    const onValueChange = vi.fn()
    await render(
      <form>
        <Field label="Due">
          <DatePicker name="due" today="2027-03-02" onValueChange={onValueChange} />
        </Field>
      </form>,
    )
    await textbox('Due').click()
    await userEvent.keyboard('2027-03-09{Tab}')
    expect(onValueChange.mock.calls).toEqual([['2027-03-09']])
    expect(sent()).toEqual({ due: '2027-03-09' })
  })

  test('says what is wrong with a day that does not exist', async () => {
    await render(
      <Field label="Due">
        <DatePicker today="2027-03-02" />
      </Field>,
    )
    await textbox('Due').click()
    await userEvent.keyboard('soon{Tab}')
    await expect.element(textbox('Due')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(textbox('Due')).toHaveValue('soon')
  })

  test('is worked by keyboard, and Escape gives the focus back', async () => {
    await render(
      <Field label="Due">
        <DatePicker today="2027-03-02" defaultValue="2027-03-09" />
      </Field>,
    )
    await userEvent.keyboard('{Tab}{Tab}{Enter}')
    await expect.element(page.getByRole('grid', { name: 'March 2027' })).toBeVisible()
    const days = [...document.querySelectorAll('[data-slot=calendar-day]')]
    expect(new Set(days.map((day) => day.getBoundingClientRect().left)).size, 'columns').toBe(7)
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    await expect.element(textbox('Due')).toHaveValue('03/17/2027')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('grid')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('grid')).not.toBeInTheDocument()
    expect(document.activeElement?.getAttribute('data-slot')).toBe('date-picker-trigger')
  })

  test('takes a first and a last day from the calendar', async () => {
    await render(
      <form>
        <ATrip />
      </form>,
    )
    await page.getByRole('button').first().click()
    const day = (date: string) => page.getByRole('grid').element().querySelector<HTMLElement>(`[data-value="${date}"]`)!
    day('2027-03-20').click()
    expect(allSent('stay')).toEqual(['2027-03-09', '2027-03-12'])
    await vi.waitFor(() => expect(day('2027-03-20').hasAttribute('data-range-start')).toBe(true))
    day('2027-03-22').click()
    await expect.element(textbox('Check out')).toHaveValue('03/22/2027')
    expect(allSent('stay')).toEqual(['2027-03-20', '2027-03-22'])
  })

  // UI SDK hands on a typed range even when a day in it can't be picked, so what is promised is that it says so and
  // the form stays.
  test('whatever two days are typed, a form is only sent with a range that is allowed', async () => {
    const [min, max] = ['2027-03-02', '2027-03-28']
    const full = '2027-03-14'
    const { rerender } = await render(<></>)
    const day = fc.integer({ min: 1, max: 31 }).map((n) => `2027-03-${`${n}`.padStart(2, '0')}`)
    let key = 0
    const seen = new Set<boolean>()
    await fc.assert(
      fc.asyncProperty(day, day, async (first, last) => {
        await rerender(
          <form key={key++}>
            <DatePicker
              name="stay"
              range
              names={['From', 'To']}
              min={min}
              max={max}
              unavailable={[full]}
              maxDays={7}
              today={min}
              required
            />
          </form>,
        )
        await textbox('From').fill(first)
        await textbox('To').fill(last)
        await userEvent.keyboard('{Tab}')
        const length = (Date.parse(last) - Date.parse(first)) / 86_400_000 + 1
        const isAllowed = first >= min && last <= max && length >= 1 && length <= 7 && !(first <= full && full <= last)
        seen.add(isAllowed)
        expect(document.querySelector('form')!.checkValidity()).toBe(isAllowed)
        expect(document.querySelectorAll('input[aria-invalid=true]').length > 0).toBe(!isAllowed)
        if (isAllowed) expect(allSent('stay')).toEqual([first, last])
      }),
      { numRuns: 80, seed: 19 },
    )
    expect(seen.size).toBe(2)
  }, 40_000)
})

describe('with an agent', () => {
  test('reads the choices while they are closed, and works each by its own name', async () => {
    const agent = createAgent()
    await render(
      <form>
        <Room />
        <City />
        <ATrip />
        <Button>Send</Button>
      </form>,
    )
    const labels = agent.snapshot().map(({ label }) => label)
    expect(new Set(labels).size, labels.join(', ')).toBe(labels.length)

    const read = async (within: string) => {
      const answer = await agent.query({ within })
      if ('error' in answer) throw new Error(answer.error)
      return answer.flatMap(({ items }) => items ?? []).map(({ label }) => label)
    }
    expect(await read('Room')).toEqual(['Quiet side', 'Harbour view', 'Near the lift', 'Family room', 'Top floor'])
    expect(await read('City')).toContain('Copenhagen')
    expect(page.getByRole('listbox').elements()).toHaveLength(0)

    const set = async (ref: string, value: unknown) => {
      const { ok, error } = await agent.act({ steps: [{ ref, action: 'setValue', args: [value] }] })
      return ok || error?.message
    }
    expect(await set('Room', 'Harbour view')).toBe(true)
    expect(await set('City', 'Copenhagen')).toBe(true)
    expect(await set('Answer by', '2027-03-05')).toBe(true)
    await vi.waitFor(() => expect(sent()).toMatchObject({ room: 'harbour', city: 'cph', deadline: '2027-03-05' }))
    expect(await set('Room', 'Top floor')).not.toBe(true)
    expect(await set('Answer by', '2027-02-05')).not.toBe(true)
  })
})

const opened = [
  { name: 'Select', Shown: Room, open: () => combobox('Room').click(), ready: () => option('Family room') },
  {
    name: 'Combobox',
    Shown: City,
    open: async () => {
      await combobox('City').click()
      await userEvent.keyboard('a')
    },
    ready: () => option('Amsterdam'),
  },
  {
    name: 'DatePicker',
    Shown: ATrip,
    open: () => page.getByRole('button').first().click(),
    ready: () => page.getByRole('grid'),
  },
]
describe.each(opened)('$name, open', ({ name, Shown, open, ready }) => {
  test.each(['light', 'dark'])('looks right in %s', async (theme) => {
    await page.viewport(420, 560)
    document.documentElement.className = theme
    document.body.className = 'bg-page'
    await render(
      <main className="min-h-screen bg-page p-6">
        <Shown />
      </main>,
    )
    await open()
    await expect.element(ready()).toBeVisible()
    await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
    await vi.waitFor(() => expect(document.getAnimations().filter((one) => one.playState === 'running')).toEqual([]))
    const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`)).toEqual([])
    await expect.element(page.elementLocator(document.body)).toMatchScreenshot(`${name}-${theme}`)
  })

  test('glides open, and stands still for someone who asked for less motion', async () => {
    const list = () => document.querySelector('[data-side]')
    await motion('no-preference')
    const { unmount } = await render(<Shown />)
    await open()
    await vi.waitFor(() => expect(list()?.getAnimations().length).toBeGreaterThan(0))
    await unmount()
    await motion('reduce')
    await render(<Shown />)
    await open()
    await expect.element(ready()).toBeVisible()
    expect(
      list()
        ?.getAnimations()
        .filter((one) => one instanceof CSSTransition && one.transitionProperty === 'translate'),
    ).toEqual([])
  })
})
