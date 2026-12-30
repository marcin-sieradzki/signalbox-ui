# Card

A panel for one thing, with its title and what can be done with it.

## Use it for

- One of several things of the same kind, such as trips, where each has its own actions.

## Do

- Name it after the thing: "Team trip".
  Why: An agent tells two "Open" buttons apart by the card they are in.
- Set `level` to one below the heading above it.
  Why: People who use a screen reader move through a page by its headings.

## Don't

- Don't put a card in a card.
  Instead: Use a heading, a line or space.
  Why: Edges inside edges make everything look equally important.
- Don't make the whole card a link or a button.
  Instead: Put a Button in `actions`.
  Why: Its text can't be selected then, and all of it is read out as one long name.
- Don't use it for things that are compared.
  Instead: Use Table.
  Why: The eye can follow a column, but not a value that moves around.

## Stop and say so

If it needs more than two actions, say so and ask. A Menu can hold the rest.
