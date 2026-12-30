# Track

One Run drawn as a line of Stops, across or down.

## Use it for

- Showing where an agent is in its work, and what comes next.
- Showing another way the Run could take.

## Do

- Keep the Run in one place and give the same one to every Track, Log and chat.
  Id: track/one-run
  Why: Then the views can't disagree.
- Change the Run only with `act`, and show the reason when it refuses.
  Id: track/change-with-act
  Why: `act` holds the rules, such as that nothing starts without its Approve.
- Go down on a phone and across on a wide screen: `direction={{ base: 'down', sm: 'across' }}`.
  Id: track/down-on-phone
  Why: Names need room, and a phone has it only downwards.
- Keep a Run across to about six Stops, with short names.
  Id: track/six-stops-at-most
  Why: Each Stop gets an equal share of the width.

## Don't

- Don't use it for steps a person fills in, such as a form in parts.
  Id: track/no-form-steps
  Instead: Use Tabs, or one long form.
  Why: A Track shows someone else's work. A person can't press its Stops.
- Don't use it for how far along one step is.
  Id: track/no-single-step
  Instead: Use Progress, once it is there.
  Why: The Train says which Stop the Run is at, not how much of it is done.
- Don't move the Train ahead to make the work look fast.
  Id: track/no-fake-progress
  Instead: Move it when the agent reports.
  Why: People decide by what they see here.

## Stop and say so

If a Run needs Branches inside Branches, or two Stops at work at the same time, say so and ask. The Run model has neither.
