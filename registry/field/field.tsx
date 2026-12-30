'use client'

import type { ReactNode } from 'react'

import { Field as UiSdkField, FieldDescription, FieldError, FieldLabel, type FieldOptions } from '@ui-sdk/react/field'

import { cn } from '@/lib/signalbox'

type Words = {
  /** Says more than the label can, in a sentence. It is read out with the control. */
  help?: ReactNode
  /** What is wrong and how to put it right, from your own code. Without it, the browser's own message shows once a form is sent. */
  error?: ReactNode
}

export type FieldProps = Words & {
  /** Names the control, for people and for agents. */
  label: ReactNode
  /** The name its value is sent under in a form, if the control has none itself. */
  name?: string
  /** Switches the control off. */
  disabled?: boolean
  /** Classes to add. */
  className?: string
  /** One control: Input, Textarea or Radio Group. */
  children: ReactNode
}

/** Joins a label, help and an error to the control inside it. */
export function Field({ label, help, error, children, className, ...props }: FieldProps) {
  return (
    <FieldBox error={error} className={cn('flex flex-col gap-1.5', className)} {...props}>
      <FieldName>{label}</FieldName>
      {children}
      <FieldWords help={help} error={error} />
    </FieldBox>
  )
}

/** The Field without its order, for a control that places its own label, such as Switch. */
export function FieldBox({
  error,
  className,
  ...props
}: FieldOptions & Pick<Words, 'error'> & { className?: string; children: ReactNode }) {
  return (
    <UiSdkField
      invalid={error ? true : undefined}
      className={cn('min-w-0 font-text text-sm text-ink', className)}
      {...props}
    />
  )
}

export function FieldName({ className, children }: { className?: string; children: ReactNode }) {
  return <FieldLabel className={cn('font-semibold data-disabled:text-ink-quiet', className)}>{children}</FieldLabel>
}

/** The help, and under it the error while there is one. */
export function FieldWords({ help, error }: Words) {
  return (
    <>
      {help && <FieldDescription className="text-ink-quiet">{help}</FieldDescription>}
      <FieldError
        match={error ? true : undefined}
        className="font-semibold text-stop"
        render={(props, { message }) => (
          <div {...props}>
            <span className="flex gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 shrink-0">
                <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" className="fill-none stroke-current stroke-3" />
              </svg>
              <span>{error ?? message}</span>
            </span>
          </div>
        )}
      />
    </>
  )
}
