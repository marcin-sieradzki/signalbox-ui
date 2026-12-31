'use client'

import type { ReactNode } from 'react'

import { Switch as UiSdkSwitch, SwitchThumb, type SwitchOptions } from '@ui-sdk/react/switch'

import { FieldBox, FieldName, FieldWords } from '@/components/ui/field'
import { cn } from '@/lib/signalbox'

export type SwitchProps = SwitchOptions & {
  /** Names it, for people and for agents. Pressing it works too. */
  children: ReactNode
  /** Says more than the label can, in a sentence. */
  help?: ReactNode
  /** What is wrong and how to put it right, from your own code. */
  error?: ReactNode
  /** Classes to add. */
  className?: string
}

/** Turns one setting on or off, right away. The label is on the left and the switch at the right edge. */
export function Switch({ children, help, error, className, ...props }: SwitchProps) {
  return (
    <FieldBox error={error} className={cn('flex items-start justify-between gap-4', className)}>
      <span className="flex min-w-0 flex-col gap-1 py-3">
        <FieldName className="font-medium">{children}</FieldName>
        <FieldWords help={help} error={error} />
      </span>
      <UiSdkSwitch
        className={cn(
          'group/switch relative my-2 flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-control border border-control bg-panel px-1 after:absolute after:-inset-2',
          'transition-colors duration-150 ease-settle motion-reduce:transition-none',
          'outline-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2',
          'data-checked:border-clear data-checked:bg-clear data-checked:shadow-clear',
          'data-invalid:border-stop',
          'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-well data-disabled:shadow-none',
        )}
        {...props}
      >
        <SwitchThumb
          className={cn(
            'block size-5 rounded-control bg-ink-quiet transition-transform duration-300 ease-settle motion-reduce:transition-none',
            'data-checked:translate-x-6 data-checked:bg-on-clear data-disabled:bg-control rtl:data-checked:-translate-x-6',
          )}
        />
      </UiSdkSwitch>
    </FieldBox>
  )
}
