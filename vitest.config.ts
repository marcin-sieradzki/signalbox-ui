import { fileURLToPath } from 'node:url'

import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwind()],
  resolve: {
    alias: [
      { find: '@/lib/signalbox-run', replacement: at('./registry/run/run.ts') },
      { find: '@/lib/signalbox-layout', replacement: at('./registry/base/layout.ts') },
      { find: '@/lib/signalbox', replacement: at('./registry/base/signalbox.ts') },
      { find: /^@\/components\/ui\/(.+)$/, replacement: at('./registry/$1/$1.tsx') },
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'node', include: ['{registry,kit,site,evals}/**/*.test.ts'], environment: 'node' },
      },
      {
        extends: true,
        // Finds every package before the tests start. One found halfway reloads the page and fails them.
        optimizeDeps: { entries: ['registry/**/*.tsx', 'site/ui/landing/*.tsx'] },
        test: {
          name: 'browser',
          testTimeout: 5000,
          include: ['{registry,site}/**/*.test.tsx'],
          setupFiles: ['registry/test/setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright({
              // Letters are drawn the same way on every Linux computer, so pictures from one match another.
              launchOptions: { args: ['--font-render-hinting=none', '--disable-lcd-text'] },
              // A turning spinner never gives the same picture twice.
              contextOptions: { reducedMotion: 'reduce' },
            }),
            viewport: { width: 640, height: 480 },
            instances: [{ browser: 'chromium' }],
            // One in a hundred let a grey line pass for a yellow one.
            expect: { toMatchScreenshot: { comparatorOptions: { allowedMismatchedPixelRatio: 0.001 } } },
          },
        },
      },
    ],
  },
})
