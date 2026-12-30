# Field

Joins a label, help and an error to the control inside it.

## Use it for

- An Input, a Textarea or a Radio Group.

## Do

- Give every control in a form its own label.
  Id: field/own-label
  Why: A person hears it, and an agent finds the control by it.
- Say in an error what to do about it.
  Id: field/error-says-what-to-do
  Why: "Invalid" tells a person nothing they can act on.

## Don't

- Don't put a Checkbox, a Switch or a Slider in it.
  Id: field/no-self-labelled
  Instead: Give them their label as children. They take `help` and `error` too.
  Why: They would get two labels.
- Don't use a placeholder as the label.
  Id: field/no-placeholder-label
  Instead: Write a `label`.
  Why: It goes away as soon as someone types.
- Don't mark what is required with a star.
  Id: field/no-star
  Instead: Write "(optional)" in the labels of the few that aren't required.
  Why: A star needs explaining, and most fields should be needed.

## Stop and say so

If a field needs two controls, say so and ask. An error can only belong to one.
