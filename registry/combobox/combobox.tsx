'use client'

import {
  Combobox as UiSdkCombobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from '@ui-sdk/react/combobox'

import {
  asData,
  Chevron,
  choiceLook,
  controlLook,
  listLook,
  listSize,
  Tick,
  type Choice,
  type SelectProps,
} from '@/components/ui/select'
import { cn } from '@/lib/signalbox'

export type ComboboxChoice = Choice & {
  /** Other words that find it, such as "CPH" for "Copenhagen". */
  keywords?: string[]
}

export type ComboboxProps = Omit<SelectProps, 'items' | 'placeholder'> & {
  /** What it finds: choices, or groups of them with a `label`. */
  items: (ComboboxChoice | { label: string; items: ComboboxChoice[] })[]
  /** What to type, as an example: "Try Copenhagen". */
  placeholder?: string
  /** What it says when nothing matches. */
  empty?: string
}

/** One choice out of many, found by typing a part of it. Put it in a Field, which names it. */
export function Combobox({
  items,
  placeholder,
  empty = 'Nothing matches. Try another word.',
  value,
  defaultValue,
  onValueChange,
  'aria-label': label,
  className,
  ...props
}: ComboboxProps) {
  return (
    <UiSdkCombobox<string>
      items={asData(items)}
      filter={(item, query) => matches(item, query)}
      // Set here on purpose: UI SDK may change its own, and Enter must go on doing the same in our apps.
      autoHighlight
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next: string | null) => onValueChange?.(next)}
      {...props}
    >
      <span className={cn('relative block w-full min-w-0', className)}>
        <ComboboxInput
          aria-label={label}
          placeholder={placeholder}
          className={cn(controlLook, 'pe-11 placeholder:text-ink-quiet')}
        />
        {/* For a mouse or a finger. The arrow keys open the list from the box itself. */}
        <ComboboxTrigger
          tabIndex={-1}
          aria-hidden="true"
          className="group/trigger absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center text-ink data-disabled:cursor-not-allowed data-disabled:text-ink-quiet"
        >
          <Chevron />
        </ComboboxTrigger>
      </span>
      <ComboboxContent sideOffset={6} collisionPadding={16} className={listLook} style={listSize}>
        <ComboboxEmpty className="px-3 py-3 text-ink-quiet empty:sr-only">{empty}</ComboboxEmpty>
        <ComboboxList>
          {items.map((item) =>
            'items' in item ? (
              <ComboboxGroup key={item.label}>
                <ComboboxGroupLabel className="px-3 py-2 text-xs font-semibold text-ink-quiet">
                  {item.label}
                </ComboboxGroupLabel>
                {item.items.map((one) => (
                  <Row key={one.value} {...one} />
                ))}
              </ComboboxGroup>
            ) : (
              <Row key={item.value} {...item} />
            ),
          )}
        </ComboboxList>
      </ComboboxContent>
    </UiSdkCombobox>
  )
}

function Row({ value, label, keywords, disabled }: ComboboxChoice) {
  return (
    <ComboboxItem value={value} label={label} keywords={keywords} disabled={disabled} className={choiceLook}>
      <span className="min-w-0 wrap-anywhere">{label}</span>
      <ComboboxItemIndicator>
        <Tick />
      </ComboboxItemIndicator>
    </ComboboxItem>
  )
}

/** Without case and accents: "Ærø" and "aero", "Malmö" and "malmo" are the same here. */
const plain = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('æ', 'ae')
    .replaceAll('ø', 'o')
    .replaceAll('ß', 'ss')
    .replaceAll('ł', 'l')

/** Whether every word that was typed starts a word of the label or a keyword, in any order. */
export function matches({ label, keywords = [] }: { label: string; keywords?: readonly string[] }, query: string) {
  const words = [label, ...keywords].flatMap((text) => plain(text).split(/[^\p{L}\p{N}]+/u))
  const typed = plain(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
  return typed.every((part) => words.some((word) => word.startsWith(part)))
}
