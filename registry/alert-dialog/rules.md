# Alert Dialog

Asks a person before something that can't be undone.

## Use it for

- Deleting, paying, sending or publishing, where a person has to say yes.

## Do

- Ask a question that names the thing: "Delete Team trip?"
  Id: alert-dialog/question-names-thing
  Why: "Are you sure?" can't be answered without looking behind the dialog.
- Say what is lost, and for whom.
  Id: alert-dialog/say-what-is-lost
  Why: It is the last chance to know.
- Use the same verb in the question and on the button.
  Id: alert-dialog/same-verb
  Why: "Delete" can't be mistaken. "Yes" and "OK" can.
- Check on the server that a person confirmed, if it costs money or can't be undone.
  Id: alert-dialog/server-checks
  Why: This guards the page. An agent that calls your server never sees it.
- Give `createAgent` an `allow` that asks a person when `step.confirm` is set.
  Id: alert-dialog/allow-asks-person
  Why: UI SDK takes an `allow` that returns true as the person's own yes.

## Don't

- Don't use it for something that can be undone.
  Id: alert-dialog/no-undoable
  Instead: Do it, and offer an undo.
  Why: People stop reading what they are always asked.
- Don't open it from inside a dialog or a drawer.
  Id: alert-dialog/no-nesting
  Instead: Close that one first, or put the question inside it.
  Why: Nobody can tell which one Escape will close, and the first one hides behind the second.
- Don't use it for a Step in a Run.
  Id: alert-dialog/no-run-step
  Instead: Use Approval.
  Why: An Approval keeps the question next to the Run, and says which Ask was answered.
- Don't use it for news that needs no answer.
  Id: alert-dialog/no-news
  Instead: Show the message in the page.
  Why: It stops everything a person is doing.

## Stop and say so

If the choice has more than two answers, or needs a reason typed in, say so and ask. This has one yes and one no.
