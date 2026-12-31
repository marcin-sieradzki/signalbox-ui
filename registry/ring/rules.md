# Ring

One Run drawn as a ring with a piece for each Step, and the same Steps as a list.

## Use it for

- Showing where an agent is in its work, and what comes next.
- Showing another way the Run could take.

## Do

- Keep the Run in one place and give the same one to every Ring, Log and chat.
  Id: ring/one-run
  Why: Then the views can't disagree.
- Change the Run only with `act`, and show the reason when it refuses.
  Id: ring/change-with-act
  Why: `act` holds the rules, such as that nothing starts without its Approve.
- Put the Run's Approval in the middle: `<Ring run={run}><Approval run={run} align="center" … /></Ring>`.
  Id: ring/approval-in-the-middle
  Why: The question then stands where the Run is, and nobody has to look for the buttons.
- Leave the middle empty where a person only looks, such as in a side panel.
  Id: ring/empty-middle-to-look
  Why: The ring is then small and says how many Steps are done.
- Give a Run at most about twelve Steps, with short names.
  Id: ring/twelve-steps-at-most
  Why: Each Step gets an equal piece of the ring. Up to six stand around it, and more go in a list.

## Don't

- Don't use it for steps a person fills in, such as a form in parts.
  Id: ring/no-form-steps
  Instead: Use Tabs, or one long form.
  Why: A Ring shows someone else's work. A person can't press its Steps.
- Don't use it for how far along one step is.
  Id: ring/no-single-step
  Instead: Use Progress, once it is there.
  Why: A piece of the ring says that its Step is at work, not how much of it is done.
- Don't light up a piece early to make the work look fast.
  Id: ring/no-fake-progress
  Instead: Start and finish a Step when the agent reports it.
  Why: People decide by what they see here.

## Stop and say so

If a Run needs Branches inside Branches, or two Steps at work at the same time, say so and ask. The Run model has neither.
