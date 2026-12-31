# Testing seams

Tests cut in at these seams only. No test calls a model or the network.

1. **Run model**: pure. A Run and an action (approve, hold, release, switch way, step finished, step failed) in; the next Run and its Log entry, or a refusal, out. Catches holding while a Step runs, switching way too late and approving twice. Its rules are model-checked first, and each one is also a property-based test here (ADR 0010).
2. **Component behaviour**: a component rendered in a browser-mode test, driven by keyboard and pointer; roles, names, states and callbacks out. Also an axe check and a screenshot in each theme. Catches lost focus, missing names, status shown by colour alone and changes nobody meant to make. Where a component has real logic (Combobox filtering, Date Picker ranges), property-based tests cut in at that logic.
3. **Agent bridge**: a page of our components and UI SDK's `createAgent` in; the snapshot and the results of `act` out. Catches controls an agent can't see, two controls with one name, and an agent approving its own Step (ADR 0004). The landing page's Scripted agent is tested here too, and its script as a pure function: whatever a person presses, it is never refused its own work and the trip can always arrive.
4. **Registry build**: the registry source in, registry files out, then installed into an empty app with the shadcn CLI from a local server; the app type-checks. Also installed into an app that already uses Tailwind and shadcn, whose own pages must look the same afterwards. Catches missing dependencies, wrong targets, rules that did not ship and tokens that replace the app's own.
5. **Rules reader**: a component's source and usage rules in; docs data (props, examples, rules) or a list of problems out. Catches a rule without a reason, an example that doesn't compile and docs that drifted (ADR 0006).
6. **Misuse check**: a folder of app code in, findings with file, line and the right component out. Every rule has one failing and one passing sample, in and out of Strict mode, and Exceptions are listed with their reasons.
7. **MCP server**: a tool call in, a bounded answer out, over an in-memory transport. Catches wrong ranking and oversized answers.
8. **Eval scoring**: a finished app from an agent in, scores out. The agent runs themselves are not tests.

Mutation tests run before a release, on the code with logic: the Run model, Combobox filtering, Date Picker ranges and the Misuse check.

The landing page and docs are checked by Playwright journeys on Marcin's computer, by axe in both themes, and by screenshots for proof.
