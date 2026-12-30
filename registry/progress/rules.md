# Progress

How far work has come, when it can be counted.

## Use it for

- One piece of work with a known size: files to send, invites to write.

## Do

- Say what is being done: "Sending invites".
  Id: progress/say-what-is-done
  Why: A bar alone could be anything.
- Pass `null` while the size isn't known.
  Id: progress/null-when-unknown
  Why: A made up number is a promise that breaks.

## Don't

- Don't use it for a Run.
  Id: progress/no-run
  Instead: Use Track.
  Why: A person wants to know which Stop it is at, not a percentage.
- Don't use it for a level, such as storage in use.
  Id: progress/no-level
  Instead: Write the number: "4 of 10 GB".
  Why: This is read out as work that will end.
- Don't show it for less than a second.
  Id: progress/no-flash
  Instead: Let the Button show that it works.
  Why: It would only flash.

## Stop and say so

If the work can take more than a minute, say so and ask. A person needs a way to leave and come back.
