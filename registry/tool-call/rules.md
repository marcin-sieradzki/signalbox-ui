# Tool Call

One thing the agent does with a tool, shown in a chat. It can share a Run with a Track.

## Use it for

- A tool that changes something, or that a person has to approve, in the chat where it was asked for.
- A tool that only reads, on its own, when it helps a person to see what the agent looked at.

## Do

- Keep the Run in one place, and give the same Run and the same `onPress` to the Tool Call and to the Signal beside the Track.
  Id: tool-call/one-run-one-press
  Why: An approval in the chat then moves the Track, and the other way round. Two copies would soon disagree.
- Give it a Run when a person has to approve, even if the Run has one Stop.
  Id: tool-call/run-for-approval
  Why: The approval then names the question it answers, and an agent is refused when it tries to press it.
- Pass the whole `input`, as the tool gets it.
  Id: tool-call/whole-input
  Why: A person agrees to what they see. Something left out is something they did not agree to.
- Check the approval on the server that runs the tool too.
  Id: tool-call/server-checks
  Why: This guards the page. An agent that calls your server never sees it.

## Don't

- Don't put a password, a key or a card number in `input`.
  Id: tool-call/no-secrets
  Instead: Leave the value out, and say so in the question.
  Why: It would stay in the chat for everyone who can read it.
- Don't put an Approve button of your own beside it.
  Id: tool-call/no-own-approve
  Instead: Give it a Run.
  Why: A plain button can be pressed by an agent, and the Track would not know.
- Don't show every small step an agent takes.
  Id: tool-call/no-every-step
  Instead: Show those that change something. The rest belongs in a Log.
  Why: The question that matters gets lost among them.

## Stop and say so

If a person should change the input before they approve it, say so and ask. That is a new question, with a new approval.
