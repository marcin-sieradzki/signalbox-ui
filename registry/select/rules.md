# Select

One choice out of a list that opens.

## Use it for

- One choice out of about five to fifteen, where people know the choices.

## Do

- Put it in a Field.
  Id: select/in-a-field
  Why: Without one it has no name, so neither a screen reader nor an agent can tell what it is for.
- Put the choices in an order people expect: by size, by time or by the alphabet.
  Id: select/expected-order
  Why: They look for their own, and an order tells them where.
- Set `defaultValue` when one choice is right for most people.
  Id: select/likely-default
  Why: Most then have nothing to do.

## Don't

- Don't hide two to four choices in it.
  Id: select/no-few-choices
  Instead: Use Radio Group.
  Why: People compare best when they see them all.
- Don't use it for a long list, such as countries.
  Id: select/no-long-list
  Instead: Use Combobox.
  Why: Scrolling through a hundred is slower than typing three letters.
- Don't use it to do something.
  Id: select/no-commands
  Instead: Use Menu.
  Why: People expect that they can look and change their mind.

## Stop and say so

If a person has to choose several, say so and ask. This takes one.
