# Toast

Says that something was done, and goes away.

## Use it for

- What a person or an agent just did, when nothing else on the page shows it.

## Do

- Put one `<Toasts />` near the root of your app, and call `toast` from anywhere.
  Id: toast/one-toasts-at-root
  Why: Two of them would show every message twice.
- Offer Undo for something that can be undone.
  Id: toast/offer-undo
  Why: It is faster than a question before every action.
- Say what was done: "Six invites sent".
  Id: toast/say-what-was-done
  Why: "Success" could be about anything.

## Don't

- Don't use it for a problem that a person has to put right.
  Id: toast/no-problem-to-fix
  Instead: Use Alert, or `error` on the field.
  Why: It is gone before a person comes back to it.
- Don't use it when the page already shows the change.
  Id: toast/no-visible-change
  Instead: Show nothing.
  Why: A person has then read the same thing twice.
- Don't ask for approval in it.
  Id: toast/no-approval
  Instead: Use Approval or Alert Dialog.
  Why: It is easy to miss, and an agent may press its button.

## Stop and say so

If an action would show more than one, say so and ask. One message can sum them up.
