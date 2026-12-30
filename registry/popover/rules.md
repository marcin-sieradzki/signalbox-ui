# Popover

A few controls beside the button that opens them.

## Use it for

- One to three controls that change something near by: a budget, a filter, a display choice.

## Do

- Show the chosen value on the button: "Budget, €200".
  Id: popover/value-on-button
  Why: Nobody has to open it to know, and neither does an agent.
- Apply each change at once.
  Id: popover/apply-at-once
  Why: A press outside closes it, and a person then expects the change to be kept.

## Don't

- Don't use it for a list of commands.
  Id: popover/no-commands
  Instead: Use Menu.
  Why: A menu has its own keys, and says how many commands there are.
- Don't use it for a sentence of help.
  Id: popover/no-help-text
  Instead: Use `help` on the field, or put the sentence in the page.
  Why: Help that has to be opened is rarely read.
- Don't put something in it that a person must answer.
  Id: popover/no-must-answer
  Instead: Use Dialog.
  Why: It closes as soon as focus leaves it.

## Stop and say so

If it needs a Save button or more than three controls, say so and ask. A Dialog or a Drawer fits better.
