# Command

Finds a thing to do by typing a part of its name.

## Use it for

- Many actions in one place, for people who come back every day.

## Do

- Start each label with a verb: "Open log".
  Id: command/verb-first
  Why: People type what they want to do, and an agent chooses by the label alone.
- Give `keywords` for other words people use: "stop" for "Hold run".
  Id: command/keywords
  Why: Not everyone knows what you call it.
- Set `confirm` on an action that deletes, sends or spends.
  Id: command/confirm-risky
  Why: An agent is then refused, unless your app asks the person.
- Show the same `shortcut` here as in the menus.
  Id: command/same-shortcut
  Why: This is where people learn the keys.

## Don't

- Don't make it the only way to do something.
  Id: command/not-the-only-way
  Instead: Keep a Button or a Menu for it too.
  Why: A person who doesn't know that it exists can't look for it.
- Don't use it to choose a value.
  Id: command/no-value-choice
  Instead: Use Combobox.
  Why: This forgets what was chosen.
- Don't use it to search what people wrote.
  Id: command/no-content-search
  Instead: Give search a page of its own.
  Why: Results need more than one line, and a link that can be shared.

## Stop and say so

If the actions come from a server as a person types, say so and ask. This one has them all from the start.
