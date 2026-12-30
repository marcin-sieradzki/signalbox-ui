'use client'

import { useState, type ComponentType } from 'react'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { Stack } from '@/components/ui/stack'

import { examples } from '../generated/examples'

const views = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
]

/** An example running, and the code it runs. */
export function Example({ component, name, title, code }: Record<'component' | 'name' | 'title' | 'code', string>) {
  const [view, setView] = useState('preview')
  const Live = (examples as Record<string, Record<string, ComponentType>>)[component]?.[name]
  return (
    <section aria-label={title} className="overflow-hidden rounded-panel border border-line bg-panel">
      <div className="border-b border-line p-2.5">
        <SegmentedControl
          aria-label={`Show ${title} as`}
          value={view}
          onValueChange={setView}
          options={views}
          className="max-w-48"
        />
      </div>
      {view === 'preview' ? (
        <Stack direction="across" gap={3} align="center" justify="center" wrap className="min-h-48 p-6">
          {Live && <Live />}
        </Stack>
      ) : (
        // It scrolls sideways, so a keyboard has to reach it.
        <div
          tabIndex={0}
          role="group"
          aria-label={`Code of ${title}`}
          className="min-h-48 overflow-x-auto p-6 outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <pre className="font-code text-sm">
            <code className="font-code">{code}</code>
          </pre>
        </div>
      )}
    </section>
  )
}
