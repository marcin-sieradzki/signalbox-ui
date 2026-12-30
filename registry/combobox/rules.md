# Combobox

One choice out of many, found by typing a part of it.

## Use it for

- One choice out of more than about fifteen: a country, a city, a person.

## Do

- Put it in a Field.
  Id: combobox/in-a-field
  Why: Without one it has no name, so neither a screen reader nor an agent can tell what it is for.
- Give `keywords` for other names people use: "CPH" for "Copenhagen".
  Id: combobox/keywords
  Why: Someone who types what they know then finds it.
- Write in `empty` what to do when nothing matches.
  Id: combobox/empty-says-what-next
  Why: Otherwise people think that the list is broken.

## Don't

- Don't use it for a few choices.
  Id: combobox/no-few-choices
  Instead: Use Select, or Radio Group for two to four.
  Why: People have to think of a word before they see what there is.
- Don't use it for text that can be anything.
  Id: combobox/no-free-text
  Instead: Use Input.
  Why: What isn't in the list is lost when the box is left.
- Don't use it to run commands.
  Id: combobox/no-commands
  Instead: Use Command.
  Why: This keeps a value. Nothing happens when one is chosen.

## Stop and say so

If the choices come from a server as a person types, or people may add their own, say so and ask. This one has them all from the start.
