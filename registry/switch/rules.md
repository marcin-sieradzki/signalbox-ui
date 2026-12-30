# Switch

Turns one setting on or off, right away.

## Use it for

- A setting that changes at once.
- What an agent may do without asking.

## Do

- Name the thing, not the action: "Ask before spending".
  Id: switch/name-the-thing
  Why: The name has to be right both on and off.
- Put it back and pass `error` if the change couldn't be saved.
  Id: switch/undo-on-failure
  Why: Otherwise it shows something that isn't so.

## Don't

- Don't use it in a form with a send button.
  Id: switch/no-send-form
  Instead: Use Checkbox.
  Why: Nobody can tell if it counts already.
- Don't write "On" and "Off" beside it.
  Id: switch/no-on-off-words
  Instead: Let its side and colour show it.
  Why: A screen reader says it already, and the word is then read twice.

## Stop and say so

If turning it on spends money or can't be undone, say so and ask. It needs a person's yes first.
