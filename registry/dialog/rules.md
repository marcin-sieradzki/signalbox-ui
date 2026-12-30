# Dialog

A short task over the page, which waits until it is closed.

## Use it for

- A task of one or two steps that belongs to what is on the page: rename, invite, choose.
- A question whose answer can be changed afterwards.

## Do

- Write the title as the task or the question: "Send 14 replies?"
  Id: dialog/title-is-task
  Why: A screen reader and an agent hear the title first, and many people read nothing else.
- Name each button by what it does: "Send all", not "OK".
  Id: dialog/button-says-what
  Why: A person can then answer without reading the text again.
- Give it one button that leaves without doing anything.
  Id: dialog/one-way-out
  Why: On a phone there is no Escape key.
- Throw an Error from `action` when the work fails.
  Id: dialog/throw-on-failure
  Why: The dialog stays open with what was typed, and shows the message.
- Set `dismissible={false}` while something typed would be lost, and ask in `onDismissAttempt`.
  Id: dialog/guard-typed-text
  Why: One press beside the dialog would throw it away.

## Don't

- Don't open a dialog, an alert dialog or a drawer from inside another.
  Id: dialog/no-nesting
  Instead: Close this one first, or put the question inside it.
  Why: Nobody can tell which one Escape will close, and the first one hides behind the second.
- Don't use it before something that can't be undone.
  Id: dialog/no-permanent-action
  Instead: Use Alert Dialog.
  Why: A press beside a Dialog closes it, and an agent may press its buttons.
- Don't put a long form or a whole page in it.
  Id: dialog/no-long-form
  Instead: Give it a page of its own.
  Why: It can't be linked to, and it scrolls inside a page that scrolls.
- Don't open it by itself when the page loads.
  Id: dialog/no-open-on-load
  Instead: Show the message in the page.
  Why: It takes focus from what the person came to do.

## Stop and say so

If the task needs more than two steps, or has to be compared with what is behind it, say so and ask. A page or a Drawer fits better.
