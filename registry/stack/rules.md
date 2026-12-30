# Stack

Puts things under each other or side by side, with even space between them.

## Use it for

- Anything in one line, down or across: a form, a row of buttons, the parts of a page.
- A row that becomes a column on a phone.

## Do

- Let the Stack hold the space, with `gap`.
  Id: stack/gap-holds-space
  Why: Margins on the things inside add up, and each one has to be found when the space changes.
- Use a smaller `gap` for things that belong together than for things that don't.
  Id: stack/closer-belongs-together
  Why: Space is how people see what goes with what.
- Give it a meaning with `render`, such as `<ul />`, `<section />` or `<form />`.
  Id: stack/render-meaning
  Why: A page made only of `<div>` says nothing to a screen reader or an agent.

## Don't

- Don't use a `<div>` with `flex` for this.
  Id: stack/no-flex-div
  Instead: Use Stack, with `direction`, `gap` and `align`.
  Why: The choices are few and all ours, so pages line up without anyone measuring.
- Don't put Stacks across inside a Stack down to make columns.
  Id: stack/no-columns
  Instead: Use Grid.
  Why: Each row would size its own columns, and they wouldn't line up.
- Don't show things in another order than they are written.
  Id: stack/no-reordering
  Instead: Write them in the order they should be read.
  Why: A keyboard and a screen reader follow the written order.

## Stop and say so

If a layout needs a space that isn't in the list, or things that overlap, say so and ask. Don't add a size of your own.
