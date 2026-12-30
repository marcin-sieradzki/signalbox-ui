'use client'

import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'

/** The links of the header on a phone. */
export function HeaderMenu({ links }: { links: { href: string; label: string }[] }) {
  const router = useRouter()
  return (
    <Menu
      align="end"
      trigger={
        <Button aria-label="Go to" className="px-3 sm:hidden">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 4H16M2 9H16M2 14H16" className="stroke-current stroke-2" />
          </svg>
        </Button>
      }
      items={links.map(({ href, label }) => ({ value: href, label }))}
      onAction={(href) => router.push(href)}
    />
  )
}
