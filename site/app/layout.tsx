import './globals.css'

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { Header } from '../ui/header'

export const metadata: Metadata = {
  metadataBase: new URL('https://signalbox.marcinsieradzki.com'),
  title: { default: 'Signalbox UI, a design system for people and agents', template: '%s, Signalbox UI' },
  description:
    'A React design system written for people and agents. Everyday components, light and dark, that install as source you can change.',
}
export const viewport: Viewport = { colorScheme: 'dark light' }

/** Runs before the first paint, so the page never flashes in the other theme. Dark unless asked otherwise. */
const pickTheme = `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}`

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pickTheme }} />
      </head>
      <body>
        {/* signalbox-ignore plain-control: only for people on a keyboard, an agent has no header to skip */}
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-1 focus:bg-strong focus:p-3 focus:text-on-strong"
        >
          Skip to the content
        </a>
        <Header />
        {children}
      </body>
    </html>
  )
}
