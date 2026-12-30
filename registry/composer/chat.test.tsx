// The chat: Message List, Composer and Reasoning View, alone and together.
import { useState } from 'react'

import { createAgent } from '@ui-sdk/react/agent'
import axe from 'axe-core'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Composer } from '@/components/ui/composer'
import { MessageList, type Message } from '@/components/ui/message-list'
import { ReasoningView } from '@/components/ui/reasoning-view'

import { ATeamTrip } from '../message-list/example.tsx'

const motion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
afterEach(async () => {
  await motion('reduce')
  document.documentElement.className = ''
  document.body.className = ''
})

const box = () => page.getByRole('textbox', { name: 'Message the agent' })
const button = (name: string) => page.getByRole('button', { name, exact: true })

describe('Message List', () => {
  const some = (count: number): Message[] =>
    Array.from({ length: count }, (_, n) => ({ id: `${n}`, from: n % 2 ? 'agent' : 'person', content: `Message ${n}` }))
  const list = (messages: Message[], replying = false) => (
    <MessageList label="Chat" messages={messages} replying={replying} className="h-48" />
  )
  const log = () => page.getByRole('log', { name: 'Chat' }).element()
  const fromEnd = () => log().scrollHeight - log().scrollTop - log().clientHeight
  const scrollUp = async () => {
    await page.getByRole('log').hover()
    await cdp().send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      ...(({ x, y }) => ({ x: x + 40, y: y + 40 }))(log().getBoundingClientRect()),
      deltaX: 0,
      deltaY: -300,
    })
    await vi.waitFor(() => expect(fromEnd()).toBeGreaterThan(100))
  }

  test('starts at the newest and follows a reply as it grows', async () => {
    const { rerender } = await render(list(some(20)))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
    const reply: Message = { id: 'reply', from: 'agent', content: 'One' }
    await rerender(list([...some(20), reply]))
    await rerender(list([...some(20), { ...reply, content: 'One\n'.repeat(12) }]))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
  })

  test('stays where the person reads, until they go to the newest', async () => {
    const { rerender } = await render(list(some(20)))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
    await scrollUp()
    const place = log().scrollTop
    await rerender(list([...some(20), { id: 'reply', from: 'agent', content: 'New' }]))
    await new Promise((done) => setTimeout(done, 200))
    expect(log().scrollTop).toBe(place)
    await button('To the newest').click()
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
  })

  test('goes to the end when the person sends something', async () => {
    const { rerender } = await render(list(some(20)))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
    await scrollUp()
    await rerender(list([...some(20), { id: 'own', from: 'person', content: 'Mine' }]))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
  })

  test('can be scrolled by keyboard', async () => {
    await render(list(some(20)))
    await vi.waitFor(() => expect(fromEnd()).toBeLessThanOrEqual(1))
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(log())
    await userEvent.keyboard('{Home}')
    await vi.waitFor(() => expect(log().scrollTop).toBe(0))
  })

  test('says who wrote each, and waits for the whole reply before it is read out', async () => {
    const { rerender } = await render(list(some(2), true))
    expect(log().getAttribute('aria-busy')).toBe('true')
    expect([...log().querySelectorAll('li')].map((one) => one.textContent)).toEqual([
      'You: Message 0',
      'Agent: Message 1',
    ])
    await expect.element(page.getByText('Replying')).toBeVisible()
    await rerender(list(some(2)))
    expect(log().getAttribute('aria-busy')).toBe('false')
    await expect.element(page.getByText('Replying')).not.toBeInTheDocument()
  })

  test('new messages glide in, and stand still for someone who asked for less motion', async () => {
    await motion('no-preference')
    const { rerender } = await render(list(some(2)))
    const last = () => log().querySelector('li:last-child')!
    expect(last().getAnimations()).toHaveLength(0)
    await rerender(list(some(3)))
    expect(last().getAnimations().length).toBeGreaterThan(0)
    await motion('reduce')
    await rerender(list(some(4)))
    expect(last().getAnimations()).toHaveLength(0)
  })
})

describe('Composer', () => {
  test('Enter sends and empties the box, and Shift and Enter adds a line', async () => {
    const onSend = vi.fn()
    await render(<Composer onSend={onSend} />)
    await box().click()
    await userEvent.keyboard('  One{Shift>}{Enter}{/Shift}Two {Enter}')
    expect(onSend.mock.calls).toEqual([['One\nTwo']])
    await expect.element(box()).toHaveValue('')
  })

  test('grows with the text', async () => {
    await render(<Composer onSend={() => {}} />)
    const before = box().element().clientHeight
    await box().fill('One\nTwo\nThree')
    await vi.waitFor(() => expect(box().element().clientHeight).toBeGreaterThan(before))
  })

  test('sends nothing when there are only spaces', async () => {
    const onSend = vi.fn()
    await render(<Composer onSend={onSend} />)
    await box().click()
    await userEvent.keyboard('   {Enter}')
    expect(onSend).not.toHaveBeenCalled()
    await expect.element(button('Send')).toBeDisabled()
  })

  test('leaves Enter alone while a character is being picked', async () => {
    const onSend = vi.fn()
    await render(<Composer onSend={onSend} defaultValue="にほん" />)
    const enter = { key: 'Enter', bubbles: true, cancelable: true }
    box()
      .element()
      .dispatchEvent(new KeyboardEvent('keydown', { ...enter, isComposing: true }))
    expect(onSend).not.toHaveBeenCalled()
    box().element().dispatchEvent(new KeyboardEvent('keydown', enter))
    expect(onSend).toHaveBeenCalledOnce()
  })

  test('stops a reply, and keeps what was written meanwhile', async () => {
    const onStop = vi.fn()
    const onSend = vi.fn()
    function Replies() {
      const [replying, setReplying] = useState(true)
      return (
        <Composer
          onSend={onSend}
          replying={replying}
          onStop={() => {
            onStop()
            setReplying(false)
          }}
        />
      )
    }
    await render(<Replies />)
    await box().click()
    await userEvent.keyboard('Next{Enter}')
    expect(onSend).not.toHaveBeenCalled()
    await userEvent.keyboard('{Tab}{Enter}')
    expect(onStop).toHaveBeenCalledOnce()
    await expect.element(box()).toHaveFocus()
    await expect.element(box()).toHaveValue('Next')
    await expect.element(button('Send')).toBeEnabled()
  })

  test('pressing Send leaves the focus in the box', async () => {
    await render(<Composer onSend={() => {}} defaultValue="Hello" />)
    await button('Send').click()
    await expect.element(box()).toHaveFocus()
  })

  test('gives the message back when it did not go, before what was written since', async () => {
    let fail: (reason: Error) => void = () => {}
    await render(<Composer onSend={() => new Promise((_, reject) => (fail = reject))} defaultValue="First" />)
    await button('Send').click()
    await expect.element(box()).toHaveValue('')
    await userEvent.keyboard('Second')
    fail(new Error('You are offline.'))
    await expect.element(box()).toHaveValue('First\nSecond')
    await expect.element(page.getByRole('alert')).toHaveTextContent('You are offline.')
  })

  test('an agent can write in it and send', async () => {
    const agent = createAgent()
    const onSend = vi.fn()
    await render(<Composer onSend={onSend} />)
    await agent.act({ steps: [{ ref: 'Message the agent', action: 'setValue', args: ['Hold the run'] }] })
    await expect.element(button('Send')).toBeEnabled()
    await agent.act({ steps: [{ ref: 'Send', action: 'press' }] })
    await vi.waitFor(() => expect(onSend).toHaveBeenCalledWith('Hold the run'))
  })
})

describe('Reasoning View', () => {
  test('is closed at first, opens by keyboard, and the browser can search it', async () => {
    const onOpenChange = vi.fn()
    await render(<ReasoningView onOpenChange={onOpenChange}>Because it is closest.</ReasoningView>)
    const text = page.getByText('Because it is closest.')
    await expect.element(button('How the agent chose')).toHaveAttribute('aria-expanded', 'false')
    await vi.waitFor(() => expect(text.element().closest('[hidden]')?.getAttribute('hidden')).toBe('until-found'))
    await userEvent.keyboard('{Tab}{Enter}')
    await expect.element(button('How the agent chose')).toHaveAttribute('aria-expanded', 'true')
    await expect.element(text).toBeVisible()
    expect(onOpenChange.mock.calls).toEqual([[true]])
  })
})

test('send a message, stop the reply, and the part that was said stays', async () => {
  await render(<ATeamTrip />)
  await box().click()
  await userEvent.keyboard('Thanks{Enter}')
  await expect.element(page.getByText('This is a', { exact: false })).toBeVisible()
  await button('Stop').click()
  const said = page.getByText('This is a', { exact: false }).element().textContent
  await new Promise((done) => setTimeout(done, 300))
  expect(page.getByText('This is a', { exact: false }).element().textContent).toBe(said)
  await expect.element(button('Send')).toBeInTheDocument()
})

test.each(['light', 'dark'])('a chat at work in %s', async (theme) => {
  await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
  document.documentElement.className = theme
  document.body.className = 'bg-page'
  await render(
    <main data-testid="chat" className="w-full max-w-xl bg-page p-6">
      <MessageList
        label="Chat"
        replying
        className="h-auto"
        messages={[
          { id: '1', from: 'person', content: 'Pick the one closest to the harbour.' },
          {
            id: '2',
            from: 'agent',
            content: (
              <>
                That is Harbour Hotel, at €546 each.
                <ReasoningView>Three hotels had six free rooms.</ReasoningView>
              </>
            ),
          },
        ]}
      />
      <Composer onSend={() => Promise.reject(new Error('You are offline. Nothing was sent.'))} defaultValue="Book it" />
      <Composer label="Reply" onSend={() => {}} replying onStop={() => {}} />
    </main>,
  )
  await button('How the agent chose').click()
  await page.getByRole('button', { name: 'Send' }).click()
  await expect.element(page.getByText('You are offline. Nothing was sent.')).toBeVisible()
  ;(document.activeElement as HTMLElement).blur()
  await cdp().send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
  const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } })
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`)).toEqual([])
  await expect.element(page.getByTestId('chat')).toMatchScreenshot(`Chat-${theme}`)
})
