# Track

One Run drawn as a ring with a piece for each Stop, and the same Stops as a list.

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
- Put the Run's Signal in the middle: `<Track run={run}><Signal run={run} align="center" … /></Track>`.
  Id: track/signal-in-the-middle
  Why: The question then stands where the Run is, and nobody has to look for the buttons.
- Leave the middle empty where a person only looks, such as in a side panel.
  Id: track/empty-middle-to-look
  Why: The ring is then small and says how many Stops are done.
- Give a Run at most about twelve Stops, with short names.
  Id: track/twelve-stops-at-most
  Why: Each Stop gets an equal piece of the ring. Up to six stand around it, and more go in a list.

## Don't

- Don't use it for steps a person fills in, such as a form in parts.
  Id: track/no-form-steps
  Instead: Use Tabs, or one long form.
  Why: A Track shows someone else's work. A person can't press its Stops.
- Don't use it for how far along one step is.
  Id: track/no-single-step
  Instead: Use Progress, once it is there.
  Why: A piece of the ring says that its Stop is at work, not how much of it is done.
- Don't light up a piece early to make the work look fast.
  Id: track/no-fake-progress
  Instead: Start and finish a Stop when the agent reports it.
  Why: People decide by what they see here.

## Stop and say so

If a Run needs Branches inside Branches, or two Stops at work at the same time, say so and ask. The Run model has neither.
