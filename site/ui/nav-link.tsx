'use client'

import { Button } from '@ui-sdk/react/button'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { cn } from '@/lib/signalbox'

type NavLinkProps = { href: string; current?: 'page' | 'location'; className?: string; children: ReactNode }

/** A link an agent can find and follow too: UI SDK's bridge doesn't list a plain `<a>`. */
export function NavLink({ href, current, className, children }: NavLinkProps) {
  return (
    <Button
      render={<Link href={href} />}
      aria-current={current}
      className={cn(
        'inline-flex min-h-11 items-center rounded-control outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
    >
      {children}
    </Button>
  )
}
