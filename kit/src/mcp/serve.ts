import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import docs from '../../../registry/dist/docs/docs.json' with { type: 'json' }
import kit from '../../package.json' with { type: 'json' }
import type { Docs } from '../../../registry/docs/markdown.ts'
import { createServer } from './server.ts'

/** Answers over stdin and stdout, about the app in the folder it was started in. */
export async function serve() {
  const server = createServer({ docs: docs as Docs[], version: kit.version, app: process.cwd() })
  await server.connect(new StdioServerTransport())
}
