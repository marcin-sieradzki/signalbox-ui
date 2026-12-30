'use client'

import { useState } from 'react'

import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/signalbox'

type CopyButtonProps = {
  /** What to copy, or where to fetch it. */
  text: string | { from: string }
  label: string
  /** Said after the label, for people who can't see what is beside it and for agents. */
  what?: string
  kind?: ButtonProps['kind']
}

export function CopyButton({ text, label, what, kind = 'line' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  return (
    <>
      <Button
        kind={kind}
        className={cn(kind === 'line' && 'bg-panel')}
        onClick={async () => {
          const value = typeof text === 'string' ? text : await (await fetch(text.from)).text()
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        }}
      >
        {copied ? 'Copied' : label}
        {what && <span className="sr-only"> {what}</span>}
      </Button>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </>
  )
}
