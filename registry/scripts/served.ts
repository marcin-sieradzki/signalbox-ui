// The built registry on a local server, and the shadcn CLI adding from it, the way a person would.
// The install test and the evals both make their apps with this.
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

export const run = promisify(execFile)
export const root = resolve(import.meta.dirname, '../..')

/** Builds the registry into a folder and serves it. */
export async function serveRegistry(folder: string) {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname
    // The CLI asks shadcn's own registry for the app's base colour. We hold no colours for it to add.
    const body = path.startsWith('/shadcn/colors/')
      ? '{"inlineColors":{"light":{},"dark":{}},"cssVars":{},"inlineColorsTemplate":"","cssVarsTemplate":""}'
      : await readFile(join(folder, path), 'utf8').catch(() => null)
    if (body === null) console.error(`The CLI asked for ${path}, which isn't there`)
    response.writeHead(body === null ? 404 : 200, { 'content-type': 'application/json' }).end(body)
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  await run('node', [join(root, 'registry/scripts/build.ts'), '--url', url, '--out', folder])
  return {
    url,
    /** Adds Entries to an app with the shadcn CLI. */
    add: (app: string, names: string[]) =>
      run(
        'node',
        [
          join(root, 'node_modules/shadcn/dist/index.js'),
          'add',
          ...names.map((name) => `${url}/r/${name}.json`),
          '--yes',
        ],
        {
          cwd: app,
          // Vite sets NODE_ENV to production while it builds, and npm would then leave out what tests need.
          env: { ...process.env, NODE_ENV: 'development', REGISTRY_URL: `${url}/shadcn` },
        },
      ),
    close: () => server.close(),
  }
}

/** Every component a person can add, and the skill. */
export const everything = [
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
]
