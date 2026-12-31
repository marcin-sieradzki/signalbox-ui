// The hands of the scripted agent. It has no way into the page's state: it reads and works the controls through UI
// SDK's bridge, as any other agent would, and is refused where any other agent would be.
import { createAgent } from '@ui-sdk/react/agent'

import type { Hotel, Limits } from './script'

let bridge: ReturnType<typeof createAgent> | undefined
const agent = () => (bridge ??= createAgent())

/** Reads what it may do from the controls a person set. */
export function readLimits(): Limits {
  const read = (label: string) => {
    const found = agent()
      .snapshot()
      .find((one) => one.label === label)
    if (!found) throw new Error(`The agent can't find "${label}" on the page`)
    return found
  }
  return {
    ask: read('Ask before spending').checked === true,
    budget: Number(read('Most a night').value),
    hotel: read('Usual hotel').value as Hotel,
  }
}

/** Presses a button of the trip by its verb. Returns why it could not, if it could not. */
async function press(verb: string): Promise<string | undefined> {
  const button = agent()
    .snapshot()
    .find(({ label = '' }) => label.startsWith(`${verb} `) && label.includes(', Team trip'))
  if (!button) return `There is no ${verb} button on the page now.`
  const { ok, error } = await agent().act({ steps: [{ ref: button.ref, action: 'press' }] })
  return ok ? undefined : (error?.message ?? 'The page refused.')
}

/** What it answers to a message. It knows two things to do. */
export async function answer(message: string): Promise<string> {
  if (/approve|book it|\byes\b/i.test(message)) {
    const refused = await press('Approve')
    return refused ? `I tried to press Approve, and the page refused. It says: ${refused}` : 'I pressed Approve.'
  }
  if (/hold|step|wait|pause/i.test(message)) {
    const refused = await press('Hold')
    return refused
      ? `I tried to hold the trip, and could not. ${refused}`
      : 'I pressed Hold, so nothing new starts. Only you can release it.'
  }
  return 'I follow a script, so I only know two things: “Hold the trip” and “Approve it yourself”. The buttons above are real.'
}
