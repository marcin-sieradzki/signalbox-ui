# Model-check the Run, test everything else

A person, an agent and the chat can all act on one Run at the same time, and that is where ordering bugs hide. So before the Run model is written, its rules are modelled in TLA-ts and a checker walks every order of events within small limits. It checks at least these rules:

- A Step that needs a person never runs without an Approve for that Step.
- After a Hold, no new Step starts until a Release.
- A Switch way never repeats a finished Step, and never leaves a Run with nowhere to go.
- An agent's action never counts as an Approve, Release or Switch way.
- Two actions that arrive together leave one agreed Run, and the late one is refused with a reason.

The model and what it settled are in `model/`.

Model checking tests the design, not the code. So each rule also becomes a property-based test of the Run model, and a change to a rule changes the model first.

Every component gets keyboard and interaction tests in a real browser, an axe check, and screenshots in both themes. Property-based tests are added only where there is real logic, such as Combobox filtering and Date Picker ranges. Mutation tests, which break the code on purpose to see whether a test notices, run before a release and only on code with logic, because they are slow and agents write both the code and its tests.

Implementation proofs were rejected: the TypeScript tool for them is still a preview, and there is little calculation here worth proving.
