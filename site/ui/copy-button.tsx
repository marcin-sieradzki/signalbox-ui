'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

type CopyButtonProps = {
  /** What to copy, or where to fetch it. */
  text: string | { from: string }
  label: string
  /** Said after the label, for people who can't see what is beside it and for agents. */
  what?: string
}

export function CopyButton({ text, label, what }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  return (
    <>
      <Button
        className="bg-panel"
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
