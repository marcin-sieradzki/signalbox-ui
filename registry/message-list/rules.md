# Message List

A chat between a person and an agent, which follows new messages.

## Use it for

- What a person and an agent said to each other.
- A reply that grows while the agent writes it.

## Do

- Give it a height, or put it in a box that has one.
  Id: message-list/give-height
  Why: Without one it grows with the chat, so there is nothing to follow and the Composer moves down the page.
- Set `replying` until the reply is whole.
  Id: message-list/replying-until-whole
  Why: A screen reader then reads the reply once. Otherwise it starts again at every word.
- Keep a message's `id` while it grows.
  Id: message-list/keep-id
  Why: A new `id` is a new message, which appears and is read out again.
- Keep messages plain, and show work on a Ring.
  Id: message-list/work-on-a-ring
  Why: A person can hold a Run there or send it another way. A sentence about it can't be stopped.

## Don't

- Don't scroll the list from your own code.
  Id: message-list/no-own-scrolling
  Instead: Let it follow. It stops when the person scrolls up, and goes to the end when they send something.
  Why: Text that moves while someone reads it loses their place.
- Don't use it for what happened in a Run.
  Id: message-list/no-run-log
  Instead: Use Log.
  Why: A Log has the time and who did it, and nobody answers it.

## Stop and say so

If a chat can hold thousands of messages, say so and ask. Every message stays in the page here.
