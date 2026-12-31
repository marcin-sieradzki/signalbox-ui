# Drawer

More about one thing, at the side of the page.

## Use it for

- The details of a row, a Step or a result, while the list stays in sight.
- Filters and settings that change what is behind it.

## Do

- Name it after the thing it shows: "Harbour Hotel".
  Id: drawer/name-the-thing
  Why: A person opens several in a row, and the title tells them apart.
- Put the one thing to do in `actions`.
  Id: drawer/actions-in-actions
  Why: It stays in sight however long the content is.
- Throw an Error from `action` when the work fails.
  Id: drawer/throw-on-failure
  Why: The drawer stays open and shows the message.

## Don't

- Don't open a dialog, an alert dialog or another drawer from inside it.
  Id: drawer/no-nesting
  Instead: Close this one first, or put the question inside it.
  Why: Nobody can tell which one Escape will close, and the first one hides behind the second.
- Don't use it for a question.
  Id: drawer/no-question
  Instead: Use Dialog, or Alert Dialog if it can't be undone.
  Why: A drawer can be swiped away by accident.
- Don't put the main navigation in it on a large screen.
  Id: drawer/no-main-navigation
  Instead: Show the navigation in the page.
  Why: Hidden links are used less, by people and by agents.
- Don't use it for something people link to.
  Id: drawer/no-linked-content
  Instead: Give it a page of its own.
  Why: A drawer has no address.

## Stop and say so

If the page behind has to be used at the same time, say so and ask. This one makes the page wait.
