// Scores a finished app by code alone: does it build, what the Misuse check and axe find, and whether an agent and a
// person can do what the brief asks. No model takes part.
import { createRequire } from 'node:module'
import { join } from 'node:path'

import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium, type Browser } from 'playwright'
import { build, preview, type Plugin } from 'vite'

import { checkFolders } from '../kit/src/check/folder.ts'
import { run } from '../registry/scripts/served.ts'
import { Failed, Hands, type Task } from './hands.ts'

export const screens = ['members', 'settings', 'release'] as const
export type Screen = (typeof screens)[number]

export type Score = {
  /** Types and the build pass. The rest is empty when they don't. */
  builds: boolean
  /** What the types or the build said. */
  problem?: string
  /** Findings of the Misuse check, as anyone gets them. */
  misuse: string[]
  /** What Strict mode finds on top of those. */
  strict: string[]
  /** What axe finds, in light and in dark, as "rule: element". */
  accessibility: string[]
  tasks: { name: string; done: boolean; why?: string }[]
}

// The page gets the bridge from outside, before the app starts, so the agent that built it needn't know of the test.
const bridge: Plugin = {
  name: 'signalbox-bridge',
  enforce: 'pre',
  transform: (code, id) =>
    /\/src\/main\.tsx$/.test(id)
      ? `import { createAgent as signalboxCreateAgent } from '@ui-sdk/react/agent'\nglobalThis.signalboxAgent = signalboxCreateAgent()\n${code}`
      : undefined,
}

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

async function buildApp(app: string): Promise<string | undefined> {
  try {
    await run('node', [join(app, 'node_modules/typescript/bin/tsc'), '-p', app], { cwd: app })
    await run('node', [join(app, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: app })
  } catch (error) {
    const { stdout = '', stderr = '' } = error as { stdout?: string; stderr?: string }
    return `${stdout}${stderr}`.replaceAll(app, '').trim() || String(error)
  }
}

export async function score(app: string, screen: Screen, pictures?: string): Promise<Score> {
  const found = ({ file, line, rule }: { file: string; line: number; rule: string }) => `${file}:${line} ${rule}`
  const misuse = (await checkFolders(['src'], { strict: false }, app)).findings.map(found)
  const strict = (await checkFolders(['src'], { strict: true }, app)).findings
    .map(found)
    .filter((one) => !misuse.includes(one))
  const problem = await buildApp(app)
  const empty = { misuse, strict, accessibility: [], tasks: [] }
  if (problem) return { builds: false, problem, ...empty }

  // The app's own Vite settings are left aside.
  const base = { root: app, configFile: false as const, logLevel: 'error' as const }
  await build({
    ...base,
    plugins: [bridge, react(), tailwind()],
    resolve: { tsconfigPaths: true },
    build: { outDir: 'dist-scored' },
  })
  const site = await preview({ ...base, build: { outDir: 'dist-scored' }, preview: { port: 0, host: '127.0.0.1' } })
  const browser = await chromium.launch()
  try {
    const url = site.resolvedUrls?.local[0] ?? ''
    const { tasks } = (await import(`./screens/${screen}/tasks.ts`)) as { tasks: Task[] }
    return {
      builds: true,
      misuse,
      strict,
      accessibility: await accessibility(browser, url, pictures),
      tasks: await inOrder(tasks, (task) => tryTask(browser, url, task)),
    }
  } finally {
    await browser.close()
    await site.close()
  }
}

async function inOrder<In, Out>(all: In[], each: (one: In) => Promise<Out>) {
  const out: Out[] = []
  for (const one of all) out.push(await each(one))
  return out
}

async function open(browser: Browser, url: string, width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  await page.goto(url)
  await page.waitForTimeout(300)
  return page
}

async function tryTask(browser: Browser, url: string, task: Task) {
  const page = await open(browser, url)
  try {
    await task.run(new Hands(page))
    return { name: task.name, done: true }
  } catch (error) {
    // The page may stop a click or crash. That is a failed task, not a broken test.
    const why =
      error instanceof Failed ? error.message : `${error instanceof Error ? error.message : error}`.split('\n')[0]
    return { name: task.name, done: false, why }
  } finally {
    await page.close()
  }
}

async function accessibility(browser: Browser, url: string, pictures?: string) {
  const found = new Set<string>()
  for (const theme of ['light', 'dark']) {
    for (const width of [1280, 390]) {
      const page = await open(browser, url, width)
      await page.emulateMedia({ colorScheme: theme as 'light' | 'dark', reducedMotion: 'reduce' })
      await page.evaluate((name) => document.documentElement.classList.toggle('dark', name === 'dark'), theme)
      await page.evaluate(() => document.fonts.ready)
      if (pictures) await page.screenshot({ path: join(pictures, `${theme}-${width}.png`), fullPage: true })
      if (width === 1280) {
        await page.addScriptTag({ path: axe })
        const results = await page.evaluate(async () => {
          const { violations } = await (window as unknown as { axe: typeof import('axe-core') }).axe.run()
          return violations.flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id}: ${target.join(' ')}`))
        })
        for (const one of results) found.add(`${theme}, ${one}`)
      }
      await page.close()
    }
  }
  return [...found]
}
