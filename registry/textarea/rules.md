# Textarea

Several lines of text, in a box that grows with them.

## Use it for

- Telling an agent what to do.
- A note or a message.

## Do

- Put it in a Field.
  Id: textarea/in-a-field
  Why: Without one it has no name, so neither a screen reader nor an agent can tell what it is for.
- Leave room for a few lines from the start.
  Id: textarea/room-from-start
  Why: The size tells a person how much to write.

## Don't

- Don't use it for one short answer.
  Id: textarea/no-short-answer
  Instead: Use Input.
  Why: Enter adds a line here, and people expect it to send the form.
- Don't stop people at a limit without a word.
  Id: textarea/no-silent-limit
  Instead: Say the limit in the Field's `help`.
  Why: Otherwise the keys seem broken.

## Stop and say so

If the text needs bold, links or pictures, say so and ask. This is for plain text.
