'use client'

import { useId } from 'react'

import {
  Command as UiSdkCommand,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from '@ui-sdk/react/command'

import { actionLook, ActionWords, type MenuAction } from '@/components/ui/menu'
import { cn } from '@/lib/signalbox'

export type CommandAction = MenuAction & {
  /** Other words that find it, such as "stop" for "Hold run". */
  keywords?: string[]
}

export type CommandProps = {
  /** Names the search, above it. */
  label: string
  /** What to type, as an example: "Try hold". */
  placeholder?: string
  /** What it finds: actions, or groups of them with a `label`. */
  items: (CommandAction | { label: string; items: CommandAction[] })[]
  /** Runs what was chosen, by its `value`. Return a Promise and the action shows that it works. Throw an Error and it shows the message. */
  onAction: (value: string) => unknown
  /** What it says when nothing matches. */
  empty?: string
  /** Classes to add. */
  className?: string
}

/** Finds a thing to do by typing a part of its name. */
export function Command({
  label,
  placeholder,
  items,
  onAction,
  empty = 'Nothing matches. Try another word.',
  className,
}: CommandProps) {
  const id = useId()
  return (
    <UiSdkCommand
      onAction={(value) => onAction(value)}
      className={cn('group/command flex w-full min-w-0 flex-col gap-2 font-text text-sm text-ink', className)}
    >
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <CommandInput
        id={id}
        placeholder={placeholder}
        className={cn(
          'min-h-11 w-full min-w-0 rounded-control border border-control bg-panel px-3 font-medium',
          'placeholder:text-ink-quiet hover:border-ink',
          'outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        )}
      />
      <CommandEmpty className="px-3 py-2 text-ink-quiet empty:sr-only">{empty}</CommandEmpty>
      <CommandList aria-label={label} className="max-h-56 overflow-y-auto">
        {items.map((item) =>
          'items' in item ? (
            <CommandGroup key={item.label}>
              <CommandGroupLabel className="px-3 py-2 text-xs font-semibold text-ink-quiet">
                {item.label}
              </CommandGroupLabel>
              {item.items.map((one) => (
                <Action key={one.value} {...one} />
              ))}
            </CommandGroup>
          ) : (
            <Action key={item.value} {...item} />
          ),
        )}
      </CommandList>
    </UiSdkCommand>
  )
}

function Action({ label, confirm, ...props }: CommandAction) {
  return (
    <CommandItem
      label={label}
      data-agent-confirm={confirm}
      className={cn(
        actionLook,
        // Focus stays in the search, so the row a key moved to needs an edge of its own.
        'group-has-focus-visible/command:data-highlighted:outline-2 data-highlighted:-outline-offset-2',
      )}
      {...props}
    >
      {({ error }) => <ActionWords label={label} shortcut={props.shortcut} error={error} />}
    </CommandItem>
  )
}
