# Log

What the agent and the person did in a Run, newest first.

## Use it for

- Checking afterwards what an agent did, and what a person let it do.
- The latest few steps beside a Track, with `newest`.

## Do

- Give it the Run that `act` returned.
  Id: log/run-from-act
  Why: Each accepted action has its entry there, so the Log and the Track can't disagree.
- Write `say` as what happened, in the past, such as "Compared three hotels".
  Id: log/past-tense
  Why: A person reads the Log later, when "Comparing hotels" no longer means anything.
- Give `at` in the words the person should read, such as "10:42".
  Id: log/readable-time
  Why: The Log shows it as it is, and only the app knows the person's time zone.

## Don't

- Don't leave out what failed or what a person refused.
  Id: log/no-left-out-failures
  Instead: Keep every entry, and show fewer with `newest`.
  Why: The Log is where people look when something went wrong.
- Don't use it for messages between the person and the agent.
  Id: log/no-messages
  Instead: Use Message list, once it is there.
  Why: A Log says what was done, not what was said.

## Stop and say so

If you need to change or remove an entry, say so and ask. A Log that can be edited proves nothing.
