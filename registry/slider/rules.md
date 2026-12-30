# Slider

Sets a number by feel, where close is good enough.

## Use it for

- A budget, a volume or a limit, where close is good enough.

## Do

- Give it a `format`, so it says "€200" and not "200".
  Id: slider/format-value
  Why: The number is read out and shown to agents in the same form.
- Choose a `step` that matters.
  Id: slider/step-that-matters
  Why: Nobody can stop at €203 with a thumb, and nobody needs to.
- Save in `onValueCommit`.
  Id: slider/save-on-commit
  Why: `onValueChange` runs for every step on the way.

## Don't

- Don't use it for a number that has to be exact.
  Id: slider/no-exact-number
  Instead: Use Input with `inputMode="numeric"`.
  Why: It is slow to land on one number.
- Don't use it for three or four choices.
  Id: slider/no-few-choices
  Instead: Use Radio Group.
  Why: Each choice then has its own name.

## Stop and say so

If a person has to set two ends of a range, say so and ask. This has one thumb.
