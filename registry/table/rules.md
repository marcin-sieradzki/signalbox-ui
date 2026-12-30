# Table

Rows that are compared by column.

## Use it for

- Many things with the same facts, where a person looks down a column to compare.

## Do

- Put what names the row in the first column.
  Id: table/name-first
  Why: It is read out before every other value in the row.
- Name each button in a row after the row: "Open Team trip".
  Id: table/button-names-row
  Why: An agent doesn't see rows, only controls. Three buttons called "Open" are the same to it.
- Set `align: 'end'` for numbers.
  Id: table/numbers-at-end
  Why: Their digits then line up, and the largest is the longest.
- On a phone, keep to the columns that fit, with the buttons in view. Put a second fact under the first: the email under the name.
  Id: table/fits-phone
  Why: A wide table scrolls sideways, and a person doesn't look for a button they can't see.
- Offer what is in the rows to an agent as a tool, if it has to read them.
  Id: table/tool-for-rows
  Why: The list an agent gets holds controls and their names, not the text in the cells.

## Don't

- Don't make a row something to click.
  Id: table/no-row-click
  Instead: Put a Button in the row.
  Why: A keyboard and an agent can't reach a row.
- Don't use it to place things on a page.
  Id: table/no-layout
  Instead: Use Grid.
  Why: A screen reader reads out rows and columns that mean nothing.
- Don't use it for two columns of names and values.
  Id: table/no-name-value-pairs
  Instead: Use a list in a Card.
  Why: There is nothing to compare.

## Stop and say so

If it needs sorting, filters or more than about a hundred rows, say so and ask. This one shows what it is given.
