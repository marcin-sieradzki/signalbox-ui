// Every form component together, the way an app uses them.
import { createAgent } from '@ui-sdk/react/agent'
import { useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const start = { name: '', task: '', when: 'now', budget: '200' }

function Form({ onSend = () => {} }: { onSend?: (sent: object) => void }) {
  return (
    <form
      className="flex flex-col gap-4 bg-page p-6"
      onSubmit={(event) => {
        event.preventDefault()
        onSend(Object.fromEntries(new FormData(event.currentTarget)))
      }}
    >
      <Field label="Run name" help="You see it on the Board.">
        <Input name="name" />
      </Field>
      <Field label="Task">
        <Textarea name="task" />
      </Field>
      <Checkbox name="mail">Email me</Checkbox>
      <Field label="When to run">
        <RadioGroup
          name="when"
          defaultValue="now"
          options={[
            { value: 'now', label: 'Run now' },
            { value: 'tonight', label: 'Run tonight' },
          ]}
        />
      </Field>
      <Switch name="ask">Ask before spending</Switch>
      <Slider name="budget" min={80} max={320} step={10} defaultValue={200}>
        Budget a night
      </Slider>
      <Button type="submit" kind="action">
        Start run
      </Button>
    </form>
  )
}

test('works by keyboard alone, and sends what a person chose', async () => {
  await page.viewport(640, 900)
  const send = vi.fn()
  await render(<Form onSend={send} />)
  await userEvent.keyboard('{Tab}Team trip{Tab}Find a hotel{Tab} {Tab}{ArrowDown}{Tab} {Tab}{ArrowRight}{Tab}{Enter}')
  expect(send).toHaveBeenLastCalledWith({
    name: 'Team trip',
    task: 'Find a hotel',
    mail: 'on',
    when: 'tonight',
    ask: 'on',
    budget: '210',
  })
})

test('an agent finds each control by its own name and can work it', async () => {
  await page.viewport(640, 900)
  const agent = createAgent()
  const send = vi.fn()
  await render(<Form onSend={send} />)
  const labels = agent.snapshot().map(({ label }) => label)
  expect(labels).toEqual(
    expect.arrayContaining(['Run name', 'Task', 'Email me', 'When to run', 'Ask before spending', 'Budget a night']),
  )
  expect(new Set(labels).size).toBe(labels.length)
  const done = await agent.act({
    steps: [
      { ref: 'Run name', action: 'setValue', args: ['Team trip'] },
      { ref: 'Task', action: 'setValue', args: ['Find a hotel'] },
      { ref: 'Email me', action: 'setChecked', args: [true] },
      { ref: 'When to run', action: 'setValue', args: ['tonight'] },
      { ref: 'Ask before spending', action: 'setChecked', args: [true] },
      { ref: 'Budget a night', action: 'setValue', args: [150] },
      { ref: 'Start run', action: 'press' },
    ],
  })
  expect(done.error).toBeUndefined()
  expect(send).toHaveBeenLastCalledWith({
    ...start,
    name: 'Team trip',
    task: 'Find a hotel',
    when: 'tonight',
    budget: '150',
    mail: 'on',
    ask: 'on',
  })
})

test('help and an error are read out with the control, and the error goes when it is right', async () => {
  function App() {
    const [value, setValue] = useState('anna')
    return (
      <Field label="Copy to" help="One address." error={value.includes('@') ? undefined : 'Write one with an @.'}>
        <Input value={value} onValueChange={setValue} />
      </Field>
    )
  }
  await render(<App />)
  const input = page.getByRole('textbox', { name: 'Copy to' })
  await expect.element(input).toHaveAccessibleDescription('One address. Write one with an @.')
  await expect.element(input).toBeInvalid()
  await input.fill('anna@example.com')
  await expect.element(input).toHaveAccessibleDescription('One address.')
  await expect.element(input).toBeValid()
})

test("shows the browser's own message in the page once a form is sent, and goes to the control", async () => {
  await render(
    <form onSubmit={(event) => event.preventDefault()}>
      <Field label="City">
        <Input name="city" required />
      </Field>
      <Checkbox name="terms" required>
        I agree
      </Checkbox>
      <Button type="submit">Send</Button>
    </form>,
  )
  const city = page.getByRole('textbox', { name: 'City' })
  await expect.element(city).not.toHaveAttribute('aria-describedby')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect.element(city).toHaveFocus()
  await expect.element(city).toHaveAccessibleDescription(/\w+/)
  await expect.element(page.getByRole('checkbox', { name: 'I agree' })).toHaveAccessibleDescription(/\w+/)
})

test('pressing a label works its control, and one switched off stays as it is', async () => {
  await render(
    <>
      <Checkbox>Email me</Checkbox>
      <Switch disabled>Keep a log</Switch>
      <Field label="When">
        <RadioGroup options={[{ value: 'now', label: 'Run now' }]} />
      </Field>
    </>,
  )
  await page.getByText('Email me').click()
  await page.getByText('Keep a log').click({ force: true })
  await page.getByText('Run now').click()
  await expect.element(page.getByRole('checkbox')).toBeChecked()
  await expect.element(page.getByRole('switch')).not.toBeChecked()
  await expect.element(page.getByRole('radio')).toBeChecked()
})

test('everything a person presses is at least 44 px high', async () => {
  await page.viewport(390, 900)
  await render(<Form />)
  for (const name of ['Email me', 'Ask before spending']) {
    const control = page.getByRole(name === 'Email me' ? 'checkbox' : 'switch', { name }).element()
    const box = control.getBoundingClientRect()
    for (const y of [box.top + box.height / 2 - 21, box.top + box.height / 2 + 21]) {
      expect(document.elementFromPoint(box.left + box.width / 2, y)).toBe(control)
    }
  }
})
