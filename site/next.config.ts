import { join } from 'node:path'

import type { NextConfig } from 'next'

export default {
  output: 'export',
  // The registry's source is outside this folder.
  turbopack: { root: join(import.meta.dirname, '..') },
} satisfies NextConfig
