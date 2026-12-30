import type { Page } from 'playwright'

/** One control, as UI SDK's agent bridge lists it. */
type Control = {
  ref: string
  component: string
  label?: string
  row?: string
  actions: string[]
  items?: { value: string; label: string }[]
  buttons?: string[]
  offPage?: boolean
  value?: unknown
}
/** Leaves out controls by name, or keeps those with an item. */
type Only = { but?: RegExp; item?: string }
type Bridge = {
  snapshot: () => Control[]
  act: (input: { steps: { ref: string; action: string; args?: unknown[] }[] }) => Promise<{
    ok: boolean
    error?: { message: string }
  }>
}
declare global {
  var signalboxAgent: Bridge | undefined
}

/** Why a task did not work out. Anything else that is thrown is a fault of ours, or of the app's. */
export class Failed extends Error {}

export type Task = {
  /** What has to work, as a sentence for the results. */
  name: string
  /** Works the page, freshly loaded. Throws Failed when the page doesn't do what the brief asks. */
  run: (hands: Hands) => Promise<void>
}

const settle = 2000

/**
 * The hands of an agent and of a person on one page. The agent's go only through the bridge, and take a control when
 * exactly one fits. Neither guesses, so what they manage depends on the page alone.
 */
export class Hands {
  readonly page: Page
  constructor(page: Page) {
    this.page = page
  }

  controls = () =>
    this.page.evaluate(() => {
      if (!globalThis.signalboxAgent) throw new Error('The bridge is not on the page')
      return JSON.parse(JSON.stringify(globalThis.signalboxAgent.snapshot())) as Control[]
    })

  /** The one control with this name. The text of its row counts as part of the name, as it does for an agent. */
  async find(name: RegExp, action: string, { but, item }: Only = {}): Promise<Control> {
    const named = (await this.controls()).filter(({ label = '', row = '', offPage, actions, component, items }) => {
      const whole = `${label} ${row}`.trim()
      // A dialog takes a press for the buttons inside it. Its own button is listed beside it.
      const takes = actions?.includes(action) && !(action === 'press' && /dialog|drawer|popover|menu/.test(component))
      return (
        !offPage &&
        takes &&
        name.test(whole) &&
        !but?.test(whole) &&
        (!item || items?.some((one) => one.label === item))
      )
    })
    if (named.length > 1) throw new Failed(`The agent finds ${named.length} controls for ${name}`)
    if (!named[0]) throw new Failed(`The agent finds no control for ${name}`)
    return named[0]
  }

  /** Works a control through the bridge. Returns why the page refused, if it did. */
  async act({ ref }: Control, action: string, ...args: unknown[]): Promise<string | undefined> {
    const { ok, error } = await this.page.evaluate((step) => globalThis.signalboxAgent!.act({ steps: [step] }), {
      ref,
      action,
      args,
    })
    return ok ? undefined : (error?.message ?? 'The page refused.')
  }

  private async must(refused: Promise<string | undefined>, what: string) {
    const why = await refused
    if (why) throw new Failed(`The agent can't ${what}: ${why}`)
  }
  async set(name: RegExp, value: string, only?: Only) {
    await this.must(this.act(await this.find(name, 'setValue', only), 'setValue', value), `set ${name}`)
  }
  async turn(name: RegExp, on: boolean) {
    await this.must(this.act(await this.find(name, 'setChecked'), 'setChecked', on), `turn ${name}`)
  }
  async press(name: RegExp) {
    await this.must(this.act(await this.find(name, 'press'), 'press'), `press ${name}`)
  }

  /**
   * How many times the page shows text now. Each piece of text is read alone: read together, "Save changes" and
   * "Saved" beside it are one word.
   */
  private shown = (text: RegExp) =>
    this.page.evaluate(({ source, flags }) => {
      const wanted = new RegExp(source, flags)
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let count = 0
      while (walker.nextNode()) {
        const visible = walker.currentNode.parentElement?.checkVisibility({ visibilityProperty: true })
        if (visible && wanted.test(walker.currentNode.textContent ?? '')) count += 1
      }
      return count
    }, text)

  private async until(text: RegExp, there: boolean, within: number) {
    const end = Date.now() + within
    do {
      if ((await this.shown(text)) > 0 === there) return true
      await this.page.waitForTimeout(50)
    } while (Date.now() < end)
    return false
  }
  /** Whether text comes onto the page, or is there. */
  says = (text: RegExp, within = settle) => this.until(text, true, within)
  /** Whether text leaves the page. */
  gone = (text: RegExp) => this.until(text, false, settle)
}

export function must(fine: boolean, why: string): asserts fine {
  if (!fine) throw new Failed(why)
}
