# The model of a Run

`run.tla.ts` says what one Run may do while a person, the agent, the Track and the chat all act on it at once. [TLA-ts](https://github.com/aidenybai/tla-ts) walks every order of events and checks the rules at the end of the file. Change it before changing what a Run may do (ADR 0010).

```sh
npm run model   # about 40 seconds
```

The command checks the rules, then takes away each line marked `// guard:` in turn and expects a rule to break. A guard that can go unnoticed means a rule is missing.

## What it settled

- **An Approve answers one ask.** It carries the ask's number, and a new price is a new ask. Otherwise a press made while looking at the old price approves the new one.
- **A Release ends one Hold.** It carries the Hold's number. Otherwise a late Release ends a Hold that someone placed after it.
- **A Reroute closes when work on the Branch starts,** not when its first Stop is done. Otherwise the Run could book both hotels.
- **A Reroute names where it goes.** Otherwise pressing it in both the Track and the chat sends the Run there and back.
- **A Run whose first Stop on a Branch failed may still be rerouted,** but never back onto a way that failed.
- **A Stop starts when the Run lets it.** The agent asks to start and waits for the answer; it doesn't begin and report afterwards.

## Limits

It covers one Run with one parting of two ways, two Stops on each, at most two presses under way, three asks, two Holds and two Reroutes. It leaves out several Runs, more ways, partings inside partings, lost presses and anything the agent does outside the Run. A pass proves the design within those limits, not the code.
