'use client'

import type { ReactNode } from 'react'

import { Checkbox as UiSdkCheckbox, CheckboxIndicator, type CheckboxOptions } from '@ui-sdk/react/checkbox'

import { FieldBox, FieldName, FieldWords } from '@/components/ui/field'
import { cn } from '@/lib/signalbox'

export type CheckboxProps = Omit<CheckboxOptions, 'group'> & {
  /** Names it, for people and for agents. Pressing it works too. */
  children: ReactNode
  /** Says more than the label can, in a sentence. */
  help?: ReactNode
  /** What is wrong and how to put it right, from your own code. */
  error?: ReactNode
  /** Classes to add. */
  className?: string
}

/** One thing a person can say yes to, with its label beside it. */
export function Checkbox({ children, help, error, className, ...props }: CheckboxProps) {
  return (
    <FieldBox error={error} className={cn('flex gap-2.5 py-3', className)}>
      <UiSdkCheckbox
        className={cn(
          // The square is small, so what can be pressed reaches past it.
          'relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-control border border-control bg-panel after:absolute after:-inset-3.5',
          'transition-colors duration-150 ease-settle motion-reduce:transition-none',
          'outline-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2',
          'data-checked:border-strong data-checked:bg-strong data-indeterminate:border-strong data-indeterminate:bg-strong',
          'data-invalid:border-stop',
          'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-well',
        )}
        {...props}
      >
        <CheckboxIndicator>
          {({ indeterminate, disabled }) => (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d={indeterminate ? 'M2.5 7H11.5' : 'M2.5 7.5L5.5 10.5L11.5 3.5'}
                className={cn('fill-none stroke-2', disabled ? 'stroke-ink-quiet' : 'stroke-on-strong')}
              />
            </svg>
          )}
        </CheckboxIndicator>
      </UiSdkCheckbox>
      <span className="flex min-w-0 flex-col gap-1">
        <FieldName className="font-medium">{children}</FieldName>
        <FieldWords help={help} error={error} />
      </span>
    </FieldBox>
  )
}
