# Grid

Puts things in equal columns, so they line up across rows too.

## Use it for

- Several things of one kind next to each other: cards, pictures, numbers.
- Fields in a form that sit in pairs.

## Do

- Start with one or two columns on a phone, and add more by screen size.
  Id: grid/phone-first
  Why: Three columns on a phone leave too little room for words.
- Give it a meaning with `render`, such as `<ul />` when it is a list.
  Id: grid/render-meaning
  Why: A screen reader then says how many there are.

## Don't

- Don't use it for things that have headings for rows and columns.
  Id: grid/no-table-data
  Instead: Use Table.
  Why: Only a table ties each value to its headings.
- Don't use it for one row of things of different widths.
  Id: grid/no-uneven-row
  Instead: Use Stack, with `direction="across"`.
  Why: Equal columns would stretch the short ones and squeeze the long ones.

## Stop and say so

If the columns need different widths, say so and ask. Don't write your own column sizes.
