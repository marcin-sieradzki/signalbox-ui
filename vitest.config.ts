import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))
/** The browser that cloud sessions come with. Elsewhere Playwright finds its own. */
const cloud = '/opt/pw-browsers/chromium'

export default defineConfig({
  plugins: [react(), tailwind()],
  resolve: {
    alias: [
      { find: '@/lib/signalbox', replacement: at('./registry/base/signalbox.ts') },
      { find: /^@\/components\/ui\/(.+)$/, replacement: at('./registry/$1/$1.tsx') },
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'node', include: ['registry/**/*.test.ts'], environment: 'node' },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          testTimeout: 5000,
          include: ['registry/**/*.test.tsx'],
          setupFiles: ['registry/test/setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright({
              launchOptions: existsSync(cloud) ? { executablePath: cloud } : {},
              // A turning spinner never gives the same picture twice.
              contextOptions: { reducedMotion: 'reduce' },
            }),
            viewport: { width: 640, height: 480 },
            instances: [{ browser: 'chromium' }],
            expect: { toMatchScreenshot: { comparatorOptions: { allowedMismatchedPixelRatio: 0.01 } } },
          },
        },
      },
    ],
  },
})
