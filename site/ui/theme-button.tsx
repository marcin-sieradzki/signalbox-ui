'use client'

import { useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/button'

const listen = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => observer.disconnect()
}
const isDark = () => document.documentElement.classList.contains('dark')

export function ThemeButton() {
  const dark = useSyncExternalStore(listen, isDark, () => true)
  return (
    <Button
      onClick={() => {
        document.documentElement.classList.toggle('dark', !dark)
        try {
          localStorage.setItem('theme', dark ? 'light' : 'dark')
        } catch {
          // Storage can be off. The theme then lasts until the page is left.
        }
      }}
    >
      {dark ? 'Light' : 'Dark'}
      <span className="sr-only"> theme</span>
    </Button>
  )
}
