'use client'

import { useState } from 'react'

import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker as UiSdkDatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
  type DatePickerOptions,
} from '@ui-sdk/react/date-picker'

import { Button } from '@/components/ui/button'
import { popoverLook } from '@/components/ui/popover'
import { controlLook } from '@/components/ui/select'
import { cn } from '@/lib/signalbox'

type Shared = Pick<DatePickerOptions, 'min' | 'max' | 'unavailable' | 'minDays' | 'maxDays' | 'locale' | 'today'> & {
  /** The name it is sent under in a form, as "2027-03-09". A range sends both of its days under it. */
  name?: string
  /** Stops a form from being sent without a date. */
  required?: boolean
  /** Switches it off. */
  disabled?: boolean
  /** Classes to add. */
  className?: string
}

type OneDay = Shared & {
  /** Takes a first and a last day instead of one. Needs `names`. */
  range?: false
  /** The date, if your code keeps it: "2027-03-09", or two of them for a range. `null` is none. */
  value?: string | null
  /** The date that is there first. */
  defaultValue?: string
  /** Runs when a date is chosen or typed. For a range, once both days are there. A typed range can hold a day that is not allowed: the box says so and the form stays, but check it before you save. */
  onValueChange?: (value: string | null) => void
  /** With `range`: the names of the two boxes, such as "Check in" and "Check out". */
  names?: undefined
  /** Names it where there is no Field. */
  'aria-label'?: string
}

type Range = Shared & {
  range: true
  value?: [first: string, last: string] | null
  defaultValue?: [first: string, last: string]
  onValueChange?: (value: [first: string, last: string] | null) => void
  names: [first: string, last: string]
  'aria-label'?: undefined
}

export type DatePickerProps = OneDay | Range

/** A day, or a first and a last day. It can be typed or picked from a calendar. Put it in a Field. */
export function DatePicker({
  range = false,
  names,
  value,
  defaultValue,
  onValueChange,
  'aria-label': label,
  className,
  ...props
}: DatePickerProps) {
  const [box, setBox] = useState<HTMLElement | null>(null)
  const input = 'min-h-10 min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-ink-quiet'
  return (
    <UiSdkDatePicker
      mode={range ? 'range' : 'single'}
      value={value}
      defaultValue={defaultValue}
      // The mode decides which of the two shapes comes back.
      onValueChange={(next) => (onValueChange as ((value: unknown) => void) | undefined)?.(next)}
      {...props}
    >
      <span
        ref={setBox}
        className={cn(
          controlLook,
          'flex items-center px-0 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2',
          'has-data-invalid:border-stop has-disabled:border-line has-disabled:bg-transparent has-disabled:text-ink-quiet',
          className,
        )}
      >
        <DatePickerInput aria-label={names?.[0] ?? label} placeholder={names?.[0]} className={input} />
        {range && (
          <>
            <svg width="16" height="8" viewBox="0 0 16 8" aria-hidden="true" className="shrink-0">
              <path d="M0 4H16" strokeDasharray="7 2" className="stroke-rail stroke-3" />
            </svg>
            <DatePickerInput end aria-label={names?.[1]} placeholder={names?.[1]} className={input} />
          </>
        )}
        <DatePickerTrigger className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-control outline-ink focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-not-allowed">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 3.5H14V14H2ZM2 7H14M5 1V5M11 1V5" className="fill-none stroke-current stroke-2" />
          </svg>
        </DatePickerTrigger>
      </span>
      <DatePickerContent
        anchor={box}
        align="start"
        sideOffset={6}
        collisionPadding={8}
        className={cn(popoverLook, 'w-auto p-3')}
        style={{ maxHeight: 'var(--available-height)' }}
      >
        <span className="flex items-center justify-between gap-2 pb-2">
          <CalendarPrevious render={<Button className="size-11 px-0" children={<Arrow way="back" />} />} />
          <CalendarHeading className="font-semibold" />
          <CalendarNext render={<Button className="size-11 px-0" children={<Arrow way="on" />} />} />
        </span>
        <CalendarGrid className="w-full border-separate border-spacing-0">
          <CalendarWeekdays>
            {(index) => (
              <CalendarWeekday index={index} className="h-8 text-center text-xs font-semibold text-ink-quiet" />
            )}
          </CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} className={dayLook} />}</CalendarWeeks>
        </CalendarGrid>
      </DatePickerContent>
    </UiSdkDatePicker>
  )
}

const dayLook = cn(
  // A day is a table cell: any other display would stack the week in one column.
  'size-10 cursor-pointer rounded-control text-center align-middle font-medium outline-ink select-none',
  'hover:bg-well focus-visible:outline-2 focus-visible:-outline-offset-2',
  // Today has a line under it, so it is not told by colour alone.
  'data-today:font-bold data-today:underline data-today:decoration-2 data-today:underline-offset-4',
  'not-data-range-middle:data-selected:bg-strong not-data-range-middle:data-selected:text-on-strong',
  'data-range-middle:rounded-none data-range-middle:bg-well',
  'data-preview:bg-well data-preview:text-ink',
  'data-range-end:bg-strong data-range-end:text-on-strong data-range-start:bg-strong data-range-start:text-on-strong',
  'data-outside:text-ink-quiet',
  'data-disabled:cursor-not-allowed data-disabled:text-ink-quiet data-disabled:line-through',
)

function Arrow({ way }: { way: 'back' | 'on' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={cn(way === 'back' && 'rotate-180')}>
      <path d="M6 3.5L10.5 8L6 12.5" className="fill-none stroke-current stroke-2" />
    </svg>
  )
}
