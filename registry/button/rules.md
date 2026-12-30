# Button

Runs an action, and shows when it is still working.

## Use it for

- Something that happens here: book, send, hold, save.
- The last step of a form.

## Do

- Use one `action` button on a screen.
  Id: button/one-action
  Why: It marks the thing a person should do next. Two of them mark nothing.
- Say what happens: "Book hotel", not "OK".
  Id: button/says-what-happens
  Why: A person may read it out of context, and an agent finds the button by this name.
- Return the Promise from `onClick`.
  Id: button/return-promise
  Why: The button then waits for it, and a second press can't book twice.
- Say why a button is off, with `focusableWhenDisabled` and `aria-describedby`.
  Id: button/say-why-off
  Why: Otherwise people can't reach it by keyboard, and nobody learns what to do about it.

## Don't

- Don't use a press to go to another page.
  Id: button/no-navigation
  Instead: Render a link, with `render={<a href="/trips" />}`.
  Why: A link can be opened in a new tab and copied. A press can't.
- Don't add a spinner or change the label while it works.
  Id: button/no-own-spinner
  Instead: Return the Promise from `onClick`.
  Why: The button already shows it, keeps its width and tells screen readers.
- Don't give two buttons on a page the same name.
  Id: button/no-same-name
  Instead: Name the thing too: "Remove Anna", "Remove Jonas".
  Why: An agent can't tell them apart, and neither can someone using a screen reader.

## Stop and say so

If the action needs a person's approval before an agent may do it, a Button is not enough. If no component here fits, say so and ask. Don't build a new one.
