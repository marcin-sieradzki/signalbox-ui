'use client'

import { Fragment } from 'react'

import {
  Select as UiSdkSelect,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'

import { popoverLook } from '@/components/ui/popover'
import { cn } from '@/lib/signalbox'

export type Choice = {
  /** What your code gets. */
  value: string
  /** What people and agents read. */
  label: string
  /** Switches it off. It stays in the list. */
  disabled?: boolean
}

export type SelectProps = {
  /** What it lists: choices, or groups of them with a `label`. */
  items: (Choice | { label: string; items: Choice[] })[]
  /** What it says before anything is chosen. */
  placeholder?: string
  /** The choice, if your code keeps it. `null` is none. */
  value?: string | null
  /** The choice that is there first. */
  defaultValue?: string
  /** Runs when something is chosen. */
  onValueChange?: (value: string | null) => void
  /** The name its value is sent under in a form. */
  name?: string
  /** Stops a form from being sent without a choice. */
  required?: boolean
  /** Switches it off. */
  disabled?: boolean
  /** Names it where there is no Field, such as in a row of filters. */
  'aria-label'?: string
  /** Classes to add. */
  className?: string
}

/** One choice out of a list that opens. Put it in a Field, which names it. */
export function Select({
  items,
  placeholder = 'Choose one',
  value,
  defaultValue,
  onValueChange,
  'aria-label': label,
  className,
  ...props
}: SelectProps) {
  return (
    <UiSdkSelect<string>
      // Also as data, so that an agent can read the choices while the list is closed.
      items={asData(items)}
      placeholder={placeholder}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next: string | null) => onValueChange?.(next)}
      {...props}
    >
      <SelectTrigger
        aria-label={label}
        className={cn(controlLook, 'group/trigger flex items-center justify-between gap-3 text-left', className)}
      >
        <SelectValue className="min-w-0 truncate data-placeholder:text-ink-quiet" />
        <Chevron />
      </SelectTrigger>
      <SelectContent sideOffset={6} collisionPadding={16} className={listLook} style={listSize}>
        {items.map((item, index) =>
          'items' in item ? (
            <Fragment key={item.label}>
              {index > 0 && <SelectSeparator className="my-1 h-0.5 bg-line" />}
              <SelectGroup>
                <SelectGroupLabel className="px-3 py-2 text-xs font-semibold text-ink-quiet">
                  {item.label}
                </SelectGroupLabel>
                {item.items.map((one) => (
                  <Row key={one.value} {...one} />
                ))}
              </SelectGroup>
            </Fragment>
          ) : (
            <Row key={item.value} {...item} />
          ),
        )}
      </SelectContent>
    </UiSdkSelect>
  )
}

function Row({ value, label, disabled }: Choice) {
  return (
    <SelectItem
      value={value}
      label={label}
      disabled={disabled}
      className={cn(choiceLook, 'focus-visible:outline-2 focus-visible:-outline-offset-2')}
    >
      <span className="min-w-0 wrap-anywhere">{label}</span>
      <SelectItemIndicator>
        <Tick />
      </SelectItemIndicator>
    </SelectItem>
  )
}

/** The items in the form UI SDK takes them. */
export const asData = <T extends Choice>(items: (T | { label: string; items: T[] })[]) =>
  items.map((item) => ('items' in item ? { type: 'group' as const, ...item } : item))

/** The box that Select, Combobox and Date Picker open from. The same as an Input. */
export const controlLook = cn(
  'min-h-11 w-full min-w-0 rounded-control border border-control bg-panel px-3 font-text text-sm font-medium text-ink',
  'hover:border-ink data-open:border-ink data-invalid:border-stop',
  'transition-colors duration-150 ease-settle motion-reduce:transition-none',
  'outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
  'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-transparent data-disabled:text-ink-quiet',
)

/** The list of Select and of Combobox: as wide as the control, and never taller than the room there is. */
export const listLook = cn(popoverLook, 'max-w-none p-1')
export const listSize = { width: 'var(--anchor-width)', maxHeight: 'min(20rem, var(--available-height))' }

export const choiceLook = cn(
  'flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-control px-3 py-2 font-medium outline-ink select-none',
  'data-disabled:cursor-not-allowed data-disabled:text-ink-quiet data-highlighted:bg-well',
)

export function Chevron() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="shrink-0 transition-transform duration-200 ease-settle group-data-open/trigger:rotate-180 motion-reduce:transition-none"
    >
      <path d="M3.5 6L8 10.5L12.5 6" className="fill-none stroke-current stroke-2" />
    </svg>
  )
}

/** The mark on what is chosen. */
export function Tick() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <path d="M3 8.5L6.5 12L13 4.5" className="fill-none stroke-current stroke-2" />
    </svg>
  )
}
