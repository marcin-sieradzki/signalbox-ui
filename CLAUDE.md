# Signalbox UI

The agent-first design system, in React on Vercel's UI SDK: agents build with it, agents operate it, and people stay in control. An agent's Run shows on a Ring that a person can hold, approve or send another way. Installed through a shadcn registry. npm workspaces: `registry` (components, tokens, rules, examples: the source of truth), `site` (Next.js: landing page, docs, registry files), `kit` (the `signalbox-ui` npm package: `check` and `mcp`), `evals` (the before-and-after test). See `README.md`; the approved design is in `design/`.

- Work is done when `npm run check` passes at the root (types, lint, the Misuse check, format, contrast, builds and browser tests). After changing `registry/base` or an `entry.ts`, also run `npm run test:install`; after changing `site`, `npm run build:site && npm run test:site`; after changing `evals`, `npm run test:evals`.
- Read the ADRs in `docs/adr/` before changing an area; the ones most often broken: an agent can never approve its own Step (0004), UI SDK is pinned to one exact version and moves only between tickets (0002), props and examples in docs are generated, never typed by hand (0006), nothing copied from Tahoe UI or Fluid Functionalism (0005).
- A component is finished when it has all five: source, usage rules, a tested example, a docs page and a misuse check. `registry/button` is the pattern to follow; rules that code can prove go in `kit/src/check`, each with one sample it finds and one it leaves alone. The docs page is built from `rules.md`, the types and `example.tsx`; a rule without a reason, a prop without a description or an example that doesn't compile stops the build. Values come from `registry/base/tokens.ts`, then `npm run tokens`.
- Every control an agent could use is a UI SDK component with a unique accessible name; plain `<button>`, `<a>` and `<input>` are invisible to the agent bridge.
- Styling: Tailwind 4 on our tokens, classes combined with `tailwind-merge`. Use only token values: no arbitrary values, no `dark:` styles, and Stack or Grid instead of a layout `<div>` (ADR 0011). Switching off a rule needs a reason beside it: `signalbox-ignore <rule>: <reason>`. Status is never shown by colour alone. Motion glides and settles, never bounces, and has a reduced-motion version (0005).
- Tests cut in at the seams in `docs/testing-seams.md`; no test calls a language model. Changing what a Run may do: change its TLA-ts model first and check it, then the code (ADR 0010). Eval runs and Playwright journeys run on Marcin's computer.
- Use the words in `GLOSSARY.md` in code, issues and docs.
- Writing or changing React code: follow the `vercel-react-best-practices` skill (in home-repo); an ADR here wins where they differ.
- The build skills (`to-spec`, `to-tickets`, `implement-spec`, `tdd`, `code-review`) live in home-repo; sessions start there with this repo at `repos/signalbox-ui`.
- Never merge a PR without Marcin's go-ahead: main deploys to production. Publishing to npm needs its own go-ahead.
- Skills and this file: write them with the `writing-for-agents` skill (in home-repo).

## Agent skills

### Issue tracker

GitHub Issues in this repository, with sub-issues and native blocking. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
