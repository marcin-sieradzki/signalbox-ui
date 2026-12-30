# Menu

A short list of things to do, behind a button.

## Use it for

- Three to ten actions on one thing, such as a Run or a row, where buttons would take too much room.

## Do

- Start each label with a verb: "Open log".
  Id: menu/verb-first
  Why: An agent chooses by the label alone, and so does a person who listens.
- Set `confirm` on an action that deletes, sends or spends.
  Id: menu/confirm-risky
  Why: An agent is then refused, unless your app asks the person.
- Open an Alert Dialog from `onAction` for the same actions.
  Id: menu/ask-before-risky
  Why: `confirm` stops agents. A person who slips needs a question too.
- Give a `shortcut` with `mod` in it.
  Id: menu/mod-shortcut
  Why: A single letter fires when a person who speaks to the computer says a word.
- Switch an action off instead of leaving it out.
  Id: menu/switch-off-not-hide
  Why: People learn where things are.

## Don't

- Don't use it to choose a value.
  Id: menu/no-value-choice
  Instead: Use Select, Radio Group or Segmented Control.
  Why: A menu doesn't show what is chosen now.
- Don't hide the main action in it.
  Id: menu/no-hidden-main-action
  Instead: Use a Button beside the menu.
  Why: What isn't in sight is used less.
- Don't put links to pages in it.
  Id: menu/no-page-links
  Instead: Use a Button with `render` and a link.
  Why: A person expects to open a link in a new tab, and a menu can't.

## Stop and say so

If it needs a menu inside the menu, or more than ten actions, say so and ask. Command fits better.
