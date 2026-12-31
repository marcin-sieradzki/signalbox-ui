# Approval

Where a person lets a Run go on, stops it or sends it another way.

## Use it for

- A Run that needs a person before a Step: something that spends, sends or deletes.
- Letting a person stop an agent before its next Step, or send it another way.

## Do

- Check the approval on the server that runs the agent too, before the work starts.
  Id: approval/server-checks
  Why: An Approval guards the page. An agent that calls your server never sees it.
- Write the question so that it can be answered alone, with what it costs: "Book Harbour Hotel for three nights?"
  Id: approval/question-stands-alone
  Why: A person approves what the question says, often without reading anything else.
- Ask again when anything in the question changes.
  Id: approval/ask-again-on-change
  Why: Each Ask has its own number, and an Approve for the old price is then refused.
- Give `createAgent` an `allow` that asks a person when `step.confirm` is set.
  Id: approval/allow-asks-person
  Why: UI SDK takes an `allow` that returns true as the person's own yes.
- Return the reason when a press is refused.
  Id: approval/return-refusal
  Why: Otherwise the person thinks that the button is broken.
- Show it with its Ring: in the middle of the ring with `align="center"`, or beside it.
  Id: approval/beside-its-ring
  Why: The Ring tells a screen reader what changed. An Approval alone is silent.

## Don't

- Don't make an Approve button of your own.
  Id: approval/no-own-approve
  Instead: Use Approval, or `data-agent-confirm` on a Button for something that isn't a Run.
  Why: A plain button can be pressed by an agent, and it doesn't say which Ask it answers.
- Don't ask for every Step.
  Id: approval/no-ask-for-every-step
  Instead: Ask where work can't be undone, and leave the rest to Hold.
  Why: People stop reading what they are always asked.
- Don't press Approve for a person after a time.
  Id: approval/no-timed-approve
  Instead: Leave the Run waiting.
  Why: Silence isn't a yes.

## Stop and say so

If approval needs two people, or a choice other than yes, say so and ask. An Approval has one Approve.
