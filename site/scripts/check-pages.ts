// Opens every page of the built site, on a phone and on a computer, in both themes: axe has to find
// nothing, and nothing may stick out sideways. `--pictures folder` also saves what it saw.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createRequire } from 'node:module'
import { extname, join } from 'node:path'
import { parseArgs } from 'node:util'

import type { AxeResults } from 'axe-core'
import { chromium } from 'playwright'

import type { Docs } from '../../registry/docs/markdown.ts'

const { values } = parseArgs({ options: { pictures: { type: 'string' } } })
const site = join(import.meta.dirname, '..')
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const docs = JSON.parse(await readFile(join(site, 'generated/docs.json'), 'utf8')) as Docs[]
const types: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost')
  const path = pathname === '/' ? '/index.html' : extname(pathname) ? pathname : `${pathname}.html`
  const body = await readFile(join(site, 'out', path)).catch(() => null)
  response
    .writeHead(body ? 200 : 404, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
    .end(body ?? '')
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
const browser = await chromium.launch()
if (values.pictures) await mkdir(values.pictures, { recursive: true })

async function check(path: string, width: number, theme: 'light' | 'dark') {
  const where = `${path} at ${width}, ${theme}`
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    colorScheme: theme,
    reducedMotion: 'reduce',
    deviceScaleFactor: values.pictures ? 2 : 1,
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await page.goto(url + path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)

  await page.addScriptTag({ path: axe })
  const { violations } = await page.evaluate(() =>
    (window as unknown as { axe: { run(): Promise<AxeResults> } }).axe.run(),
  )
  assert.deepEqual(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' ')}`),
    [],
    where,
  )
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    `${where} is wider than its window`,
  )
  assert.deepEqual(errors, [], where)

  if (values.pictures) {
    const name = `${path.slice(1).replaceAll('/', '-') || 'home'}-${width < 600 ? 'phone-' : ''}${theme}`
    await page.screenshot({ path: join(values.pictures, `${name}.png`), fullPage: true })
  }
  await context.close()
}

/** The parts of a docs page that do something. */
async function use(path: string) {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], colorScheme: 'dark' })
  const page = await context.newPage()
  await page.goto(url + path)
  await page.getByRole('radio', { name: 'Code' }).first().click()
  await page
    .getByRole('group', { name: /^Code of/ })
    .first()
    .getByText('<Button')
    .first()
    .waitFor()
  await page.getByRole('button', { name: 'Copy for an agent' }).click()
  await page.getByRole('button', { name: 'Copied' }).waitFor()
  const markdown = await readFile(join(site, `out${path}.md`), 'utf8')
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), markdown)
  await page.getByRole('button', { name: 'Light theme' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Dark theme' }).waitFor()
  assert.match(await readFile(join(site, 'out/llms.txt'), 'utf8'), new RegExp(`${path}\\.md`))
  await context.close()
}

/** The prompt on the landing page is copied whole, and every address of ours in it is there. */
async function copyPrompt() {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await context.newPage()
  await page.goto(url)
  await page.getByRole('button', { name: 'Copy prompt' }).click()
  await page.getByRole('button', { name: 'Copied' }).waitFor()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  const addresses = [...copied.matchAll(/https:\/\/signalbox\.marcinsieradzki\.com(\/\S*[\w/])/g)].map(
    ([, path]) => path!,
  )
  assert.ok(addresses.length > 1, 'The prompt names no address')
  for (const path of addresses) await readFile(join(site, 'out', path))
  await context.close()
}

try {
  const paths = ['/', ...docs.map(({ name }) => `/docs/${name}`)]
  const checks = paths.flatMap((path) =>
    [390, 1440].flatMap((width) => (['light', 'dark'] as const).map((theme) => () => check(path, width, theme))),
  )
  // Eight at a time: with every page open at once, a small computer runs out of time on some.
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let next = checks.pop(); next; next = checks.pop()) await next()
    }),
  )
  // On its own: "Copied" shows only for a moment, which a busy computer misses.
  await use('/docs/button')
  await copyPrompt()
  console.log(`${paths.length} pages are right on a phone and a computer, in both themes`)
} finally {
  await browser.close()
  server.close()
}
