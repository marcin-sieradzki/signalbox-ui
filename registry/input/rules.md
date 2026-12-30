# Input

One line of text a person can type.

## Use it for

- A name, an address or a search.
- A number that has to be exact.

## Do

- Put it in a Field.
  Why: Without one it has no name, so neither a screen reader nor an agent can tell what it is for.
- Set `type` and `autoComplete`.
  Why: A phone then shows the right keys, and the browser fills in what it knows.

## Don't

- Don't use it for a choice out of a few.
  Instead: Use Radio Group.
  Why: Typing is slower and can be wrong.
- Don't check it on every letter.
  Instead: Check when the form is sent, and pass `error` to its Field.
  Why: An address is wrong until its last letter.

## Stop and say so

If the value is a password or a card number, say so and ask. An agent must not be able to read it.
