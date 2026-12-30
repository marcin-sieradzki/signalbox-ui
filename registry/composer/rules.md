# Composer

Where a person writes to an agent, and stops its reply.

## Use it for

- Writing to an agent, under a Message List.
- Starting a Run in a person's own words.

## Do

- Set `replying` and `onStop` together.
  Id: composer/replying-with-stop
  Why: Stop takes the place of Send. Without `onStop` it is there and does nothing.
- Keep what the agent wrote when a person stops it.
  Id: composer/keep-stopped-reply
  Why: They have often stopped it because they have read enough.
- Return a Promise from `onSend` that fails when the message didn't go.
  Id: composer/failing-promise
  Why: The message comes back into the box, so nobody has to write it again.

## Don't

- Don't switch it off while the agent replies.
  Id: composer/stays-on-while-replying
  Instead: Set `replying`. The person can write the next message and send it afterwards.
  Why: People think of the next thing while they read.
- Don't use Stop to hold a Run.
  Id: composer/no-stop-as-hold
  Instead: Use the Hold button on the Track.
  Why: Stop ends a reply. A held Run keeps its place and can go on.

## Stop and say so

If people need to add files or mention others, say so and ask. This sends plain text.
