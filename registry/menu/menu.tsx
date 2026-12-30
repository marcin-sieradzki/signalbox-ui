'use client'

import { Fragment, type ReactElement } from 'react'

import {
  Menu as UiSdkMenu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  type MenuOptions,
} from '@ui-sdk/react/menu'
import { useShortcutHint } from '@ui-sdk/react/shortcuts'

import { popoverLook } from '@/components/ui/popover'
import { cn } from '@/lib/signalbox'

export type MenuAction = {
  /** What `onAction` gets. */
  value: string
  /** What it does, starting with a verb. Agents find it by this name. */
  label: string
  /** Keys that do the same from anywhere on the page, such as `mod+d`. `mod` is Command on a Mac and Control elsewhere. */
  shortcut?: string
  /** Switches it off. It stays in the list, so its place doesn't change. */
  disabled?: boolean
  /** What it does that a person has to agree to: "Deletes Team trip for everyone". An agent is then refused, unless your app asks the person. */
  confirm?: string
}

export type MenuProps = Pick<MenuOptions, 'open' | 'defaultOpen' | 'pendingAnnouncement'> & {
  /** The button that opens it. */
  trigger: ReactElement
  /** What it lists: actions, or groups of them with a `label`. */
  items: (MenuAction | { label: string; items: MenuAction[] })[]
  /**
   * Runs what was chosen, by its `value`. Return a Promise and the menu waits for it. Throw an Error and it stays
   * open and shows the message.
   */
  onAction: (value: string) => unknown
  /** The side of the button it opens on. It takes the other one if there is no room. */
  side?: 'top' | 'bottom' | 'start' | 'end'
  /** Which ends of the two line up. */
  align?: 'start' | 'center' | 'end'
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Classes to add to the list. */
  className?: string
}

/** A short list of things to do, behind a button. */
export function Menu({
  trigger,
  items,
  onAction,
  side = 'bottom',
  align = 'start',
  onOpenChange,
  className,
  ...props
}: MenuProps) {
  return (
    <UiSdkMenu
      // Listens for the keys while the menu is closed. The list itself is drawn below.
      items={items.map((item) => ('items' in item ? { type: 'group' as const, ...item } : item))}
      onAction={(value) => onAction(value)}
      onOpenChange={(open) => onOpenChange?.(open)}
      {...props}
    >
      <MenuTrigger render={trigger} />
      <MenuContent
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={16}
        className={cn(popoverLook, 'w-auto min-w-56 p-1', className)}
        style={{ maxHeight: 'var(--available-height)' }}
      >
        {items.map((item, index) =>
          'items' in item ? (
            <Fragment key={item.label}>
              {index > 0 && <MenuSeparator className="my-1 h-0.5 bg-line" />}
              <MenuGroup>
                <MenuGroupLabel className="px-3 py-2 text-xs font-semibold text-ink-quiet">{item.label}</MenuGroupLabel>
                {item.items.map((one) => (
                  <Action key={one.value} {...one} />
                ))}
              </MenuGroup>
            </Fragment>
          ) : (
            <Action key={item.value} {...item} />
          ),
        )}
      </MenuContent>
    </UiSdkMenu>
  )
}

function Action({ label, confirm, shortcut, ...props }: MenuAction) {
  const { ariaKeyshortcuts } = useShortcutHint(shortcut ?? '')
  return (
    <MenuItem
      label={label}
      // UI SDK's own `shortcut` would add its shortcut part, see Keys.
      aria-keyshortcuts={shortcut && ariaKeyshortcuts}
      data-agent-confirm={confirm}
      className={cn(actionLook, 'focus-visible:outline-2 focus-visible:-outline-offset-2')}
      {...props}
    >
      {({ error }) => <ActionWords label={label} shortcut={shortcut} error={error} />}
    </MenuItem>
  )
}

/** What a row in Menu and one in Command share. */
export const actionLook = cn(
  'group/action flex min-h-11 cursor-pointer flex-wrap items-center gap-x-4 rounded-control px-3 py-2 font-medium outline-ink select-none',
  'data-disabled:cursor-not-allowed data-disabled:text-ink-quiet data-highlighted:bg-well data-pending:cursor-progress',
)

/** The words in a row: its label, its keys or a spinner, and what went wrong. */
export function ActionWords({ label, shortcut, error }: { label: string; shortcut?: string; error: unknown }) {
  return (
    <>
      <span className="flex-1">{label}</span>
      {shortcut && <Keys keys={shortcut} />}
      <span
        aria-hidden="true"
        className="hidden size-4 animate-spin rounded-full border-2 border-current border-t-transparent group-data-pending/action:block motion-reduce:animate-none"
      />
      {error ? (
        <span className="w-full text-stop">
          {(error instanceof Error && error.message) || 'That did not work. Try again.'}
        </span>
      ) : null}
    </>
  )
}

/**
 * Only the text: a screen reader gets the keys from the row. UI SDK's own shortcut part would carry the mark of a
 * risky row to the whole list, and an agent would have to ask before every action in it.
 */
function Keys({ keys }: { keys: string }) {
  const hint = useShortcutHint(keys)
  return (
    <span aria-hidden="true" className="font-code text-xs text-ink-quiet group-data-pending/action:hidden">
      {hint.text}
    </span>
  )
}
