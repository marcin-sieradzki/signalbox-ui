# Segmented Control

Switches between a few views of the same thing.

## Use it for

- The same list or chart in another form: week, month, year.
- A filter with two to five choices.

## Do

- Give it a name, with a Field or `aria-label`.
  Id: segmented-control/give-name
  Why: "Week" alone doesn't tell an agent what it changes.
- Keep the choices about equally long.
  Id: segmented-control/equal-length
  Why: Each gets the same width, so a long one is cut off.

## Don't

- Don't use it for a setting that is on or off.
  Id: segmented-control/no-on-or-off
  Instead: Use Switch.
  Why: Two words where one would do.
- Don't use it for more than five choices.
  Id: segmented-control/five-at-most
  Instead: Use Radio Group.
  Why: They get too narrow to press on a phone.

## Stop and say so

If a press here changes something for other people, say so and ask. This looks like it only changes the view.
