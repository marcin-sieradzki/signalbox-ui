---
name: signalbox-ui
description: Signalbox UI, the agent-first design system in this app. Use before the first edit when a task adds or changes a page, form, dialog or any control, its look or its words, shows what an agent does, asks a person to approve, or reviews such code.
---

# Building with Signalbox UI

The components are source files in this app, usually in `components/ui`. Each has its rules beside it: `button.tsx` and `button.rules.md`. People and agents work the same controls, so a screen is right only when both can.

## Steps

1. **Choose.** Find each piece of the screen in [components.md](components.md). For a message, a question or something that opens over the page, [patterns.md](patterns.md) says which one. Done when every piece has a component, or you have said which one is missing and asked.
2. **Install** what the app lacks, with the command in components.md.
3. **Read the rules** of every component you chose, in the app. They belong to the version that is installed. Each rule has an Id, such as `button/one-action`: name it when you explain a choice or review a screen. When a rules file ends in "Stop and say so" and that is your case, step and ask.
4. **Build.** Lay out with Stack and Grid. Take colours, spacing and type from the tokens: `bg-panel`, `text-ink-quiet`, `border-line`. Read [copy.md](copy.md) before you write words, and [motion.md](motion.md) before anything moves.
5. **Compare** with [screens.md](screens.md) when an agent waits for a person, or when something loads, fails or can be empty. It shows whole screens built wrong and right.
6. **Check** the list below against every screen you touched, and say which points you could not check.

## The screen is done when

- Types and lint pass.
- Every control is one of these components, or a UI SDK one. An agent can't see a plain `<button>`, `<a>` or `<input>`.
- No two controls on the page share a name. In a list, the name says which row: "Remove Anna Berg".
- Everything works by keyboard, and you have looked at it in light, in dark and at 390 px wide.
- Each status has a word or a shape beside its colour.
- Whatever spends, sends or deletes waits for a person, as below.

## A person decides

- An agent's work is a Run. Change it only with `act` from `signalbox-run`, and show the reason when it refuses.
- Approval asks for approvals in a Run. Outside one, put `data-agent-confirm="Deletes 14 files"` on the control. UI SDK then refuses an agent and tells it to ask.
- An `allow` given to `createAgent` asks a person whenever `step.confirm` is set. Returning `true` there answers for them.
- Check every approval on the server as well. The page guards only the page.
