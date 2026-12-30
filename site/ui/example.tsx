'use client'

import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'
import type { ComponentType } from 'react'

import { examples } from '../generated/examples'

const tab =
  'relative min-h-9 flex-1 cursor-pointer rounded-control px-4 text-sm font-semibold outline-ink transition-colors duration-300 ease-settle focus-visible:outline-2 focus-visible:outline-offset-2 data-selected:bg-strong data-selected:text-on-strong motion-reduce:transition-none'

/** An example running, and the code it runs. */
export function Example({ component, name, title, code }: Record<'component' | 'name' | 'title' | 'code', string>) {
  const Live = (examples as Record<string, Record<string, ComponentType>>)[component]?.[name]
  return (
    // Without a first tab named here, the browser sometimes starts with no panel and React redraws the page.
    <Tabs defaultValue="preview" className="overflow-hidden rounded-panel border border-line bg-panel">
      <div className="border-b border-line p-2.5">
        <TabsList aria-label={title} className="flex max-w-48 rounded-control bg-well p-1">
          <TabsTab value="preview" className={tab}>
            Preview
          </TabsTab>
          <TabsTab value="code" className={tab}>
            Code
          </TabsTab>
        </TabsList>
      </div>
      <TabsPanel value="preview" className="flex min-h-48 flex-wrap items-center justify-center gap-3 p-6">
        {Live && <Live />}
      </TabsPanel>
      <TabsPanel value="code" className="min-h-48 p-6">
        <pre className="overflow-x-auto font-code text-sm">
          <code>{code}</code>
        </pre>
      </TabsPanel>
    </Tabs>
  )
}
