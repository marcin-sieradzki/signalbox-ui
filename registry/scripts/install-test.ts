// Installs the built registry with the shadcn CLI, the way a person would, and looks at the result:
// in an empty app the components have to type-check and look right, and in an app that already uses Tailwind
// and shadcn nothing on its page may change. Needs npm's registry, and nothing else on the network.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

import tailwind from '@tailwindcss/vite'
import { chromium } from 'playwright'
import { build, preview } from 'vite'

import { colors } from '../base/tokens.ts'

const kit = JSON.parse(await readFile(join(import.meta.dirname, '../../kit/package.json'), 'utf8')) as {
  version: string
}
const run = promisify(execFile)
const root = resolve(import.meta.dirname, '../..')
const temp = await mkdtemp(join(tmpdir(), 'signalbox-install-'))

const server = createServer(async (request, response) => {
  const path = new URL(request.url ?? '/', 'http://localhost').pathname
  // The CLI asks shadcn's own registry for the app's base colour. We hold no colours for it to add.
  const body = path.startsWith('/shadcn/colors/')
    ? '{"inlineColors":{"light":{},"dark":{}},"cssVars":{},"inlineColorsTemplate":"","cssVarsTemplate":""}'
    : await readFile(join(temp, 'served', path), 'utf8').catch(() => null)
  if (body === null) console.error(`The CLI asked for ${path}, which isn't there`)
  response.writeHead(body === null ? 404 : 200, { 'content-type': 'application/json' }).end(body)
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
await run('node', [join(root, 'registry/scripts/build.ts'), '--url', url, '--out', join(temp, 'served')])

const browser = await chromium.launch()

async function start(name: string) {
  const app = join(temp, name)
  await cp(join(root, 'registry/test', name), app, { recursive: true })
  await run('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: app })
  return app
}

const install = (app: string) =>
  run(
    'node',
    [
      join(root, 'node_modules/shadcn/dist/index.js'),
      'add',
      ...[
        'button',
        'stack',
        'grid',
        'board',
        'input',
        'textarea',
        'checkbox',
        'radio-group',
        'switch',
        'slider',
        'tabs',
        'segmented-control',
        'accordion',
        'dialog',
        'alert-dialog',
        'drawer',
        'popover',
        'tooltip',
        'menu',
        'command',
        'badge',
        'alert',
        'avatar',
        'card',
        'progress',
        'skeleton',
        'table',
        'empty-state',
        'toast',
        'date-picker',
        'combobox',
        'select',
        'reasoning-view',
        'tool-call',
        'composer',
        'message-list',
        'skill',
      ].map((name) => `${url}/r/${name}.json`),
      '--yes',
    ],
    {
      cwd: app,
      // Vite sets NODE_ENV to production while it builds, and npm would then leave out what tests need.
      env: { ...process.env, NODE_ENV: 'development', REGISTRY_URL: `${url}/shadcn` },
    },
  )

const typeCheck = (app: string) => run('node', [join(app, 'node_modules/typescript/bin/tsc'), '-p', app])

/** Builds the app and opens it in one theme. */
async function open(app: string) {
  const base = { root: app, configFile: false as const, logLevel: 'error' as const }
  await build({ ...base, plugins: [tailwind()], resolve: { tsconfigPaths: true } })
  const site = await preview({ ...base, preview: { port: 0, host: '127.0.0.1' } })
  return {
    async page(theme: 'light' | 'dark') {
      const page = await browser.newPage({ viewport: { width: 640, height: 480 }, reducedMotion: 'reduce' })
      await page.goto(site.resolvedUrls?.local[0] ?? '')
      await page.evaluate((name) => {
        document.documentElement.className = name
      }, theme)
      await page.locator('#root > *').waitFor()
      // Away from the button, which has another colour under the pointer.
      await page.mouse.move(600, 400)
      await page.evaluate(() => document.fonts.ready)
      return page
    },
    close: () => site.close(),
  }
}

const pictures = async (app: string) => {
  const site = await open(app)
  const taken = []
  for (const theme of ['light', 'dark'] as const) taken.push(await (await site.page(theme)).screenshot())
  await site.close()
  return taken
}

async function emptyApp() {
  const app = await start('empty-app')
  await install(app)
  await typeCheck(app)

  assert.equal(
    await readFile(join(app, 'src/components/ui/button.rules.md'), 'utf8'),
    // The MCP server compares the version on the last line with its own.
    `${await readFile(join(root, 'registry/button/rules.md'), 'utf8')}\n<!-- Signalbox UI ${kit.version} -->\n`,
  )

  // Claude Code and Codex each look in a folder of their own.
  for (const folder of ['.claude', '.agents']) {
    const skill = join(app, folder, 'skills/signalbox-ui')
    assert.equal(
      await readFile(join(skill, 'SKILL.md'), 'utf8'),
      await readFile(join(root, 'registry/skill/SKILL.md'), 'utf8'),
    )
    assert.match(await readFile(join(skill, 'components.md'), 'utf8'), /\*\*Board\*\*/)
  }

  const { dependencies } = JSON.parse(await readFile(join(app, 'package.json'), 'utf8'))
  assert.ok(!('motion' in dependencies), 'Button brought Motion with it')
  for (const name of ['@ui-sdk/core', '@ui-sdk/react']) {
    assert.doesNotMatch(dependencies[name], /[\^~<>*]/, `${name} can move to another version`)
    const { version } = JSON.parse(await readFile(join(app, 'node_modules', name, 'package.json'), 'utf8'))
    assert.equal(version, '0.1.0-beta.26')
  }

  const site = await open(app)
  for (const theme of ['light', 'dark'] as const) {
    const button = (await site.page(theme)).getByRole('button', { name: 'Approve' })
    const look = await button.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        color: style.backgroundColor,
        radius: style.borderRadius,
        font: style.fontFamily,
        height: style.minHeight,
      }
    })
    const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(colors.action[theme].slice(at, at + 2), 16))
    assert.equal(look.color, `rgb(${r}, ${g}, ${b})`)
    assert.equal(look.radius, '3px')
    assert.equal(look.height, '44px')
    assert.match(look.font, /^"?Schibsted Grotesk Variable/)
  }
  await site.close()
  console.log('An empty app: Button type-checks and has its look in both themes')
}

async function existingApp() {
  const app = await start('existing-app')
  const before = await pictures(app)
  await install(app)
  await typeCheck(app)
  const after = await pictures(app)
  for (const [index, theme] of ['light', 'dark'].entries()) {
    assert.ok(before[index]?.equals(after[index]!), `The existing app's page changed in ${theme}`)
  }
  assert.ok(!before[0]?.equals(before[1]!), 'The two themes look the same, so this test sees nothing')
  console.log('An existing app: its page looks the same as before, in both themes')
}

try {
  await Promise.all([emptyApp(), existingApp()])
  if (!process.argv.includes('--keep')) await rm(temp, { recursive: true, force: true })
} catch (error) {
  console.error(`The apps are left in ${temp}`)
  throw error
} finally {
  await browser.close()
  server.close()
}
