# Alert

A message in the page about what went wrong, or went well.

## Use it for

- Something that concerns the part of the page it stands in, and stays true until it is put right.

## Do

- Say what happened, why, and what to do next.
  Id: alert/what-why-next
  Why: "Something went wrong" leaves a person with nothing to do.
- Put it where the problem is, not at the top of the page.
  Id: alert/at-the-problem
  Why: A person who zooms in sees only the part they work in.
- Add it to the page when it happens.
  Id: alert/add-when-it-happens
  Why: A screen reader reads out what is added, not what was there from the start.

## Don't

- Don't use it for one wrong field.
  Id: alert/no-single-field
  Instead: Use `error` on the field.
  Why: The field then says so itself, also to a person who comes back to it.
- Don't use it for what was just done and needs no thought.
  Id: alert/no-done-news
  Instead: Use `toast`.
  Why: It would stay in the way.
- Don't use it to ask something.
  Id: alert/no-question
  Instead: Use Alert Dialog, or Approval in a Run.
  Why: A person has to be able to answer.

## Stop and say so

If more than two would show at once, say so and ask. They need one message that sums them up.
