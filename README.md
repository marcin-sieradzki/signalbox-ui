# Signalbox UI

**A design system written for people and agents.** Everyday React components in light and dark, with their rules beside them, that install as source you can change. Where an agent does the work, it shows as a Run on a Ring, and a person can hold it, approve it or send it another way. Built on Vercel's UI SDK. Made by [Marcin Sieradzki](https://www.marcinsieradzki.com).

**Status: early.** Button, Stack, Grid, Ring, Step, Log, Approval, Board, Tabs, Segmented Control, Accordion, Dialog, Alert Dialog, Drawer, Popover, Tooltip, Menu, Command, Badge, Alert, Avatar, Card, Progress, Skeleton, Table, Empty State, Toast, Message List, Composer, Reasoning View, Tool Call and the form components (Field, Input, Textarea, Checkbox, Radio Group, Switch, Slider, Select, Combobox and Date Picker) are built. The landing page and its Scripted agent are in `site/ui/landing`. It lives at [signalbox.marcinsieradzki.com](https://signalbox.marcinsieradzki.com). Until launch every page there asks search engines not to list it: `X-Robots-Tag` in `site/vercel.json`, to be removed on the day.

## What it will hold

- **The Ring set:** Board, Ring, Step, Approval, Branch and Log.
- **Core components:** 30 everyday pieces, from Button to Date Picker.
- **Layout:** Stack and Grid, with fixed spacing choices.
- **Chat:** message list, composer, tool call and reasoning view, sharing a Run with the Ring.
- **The agent kit:** usage rules and tested examples beside every component, a misuse check, a skill, an MCP server and a public before-and-after test.

Install is through the shadcn CLI, so the styled source lands in your app and is yours to change. UI SDK stays an npm dependency at an exact version.

## Working on it

```sh
npm install
npm run check         # types, lint, misuse, format, contrast, builds and browser tests
npm run misuse        # finds breaches of our own rules, with `-- --exceptions` lists where they are off
npm run dev -w site   # the docs, after npm run build
npm run test:install  # installs into an empty app and an existing one with the shadcn CLI
npm run build:site && npm run test:site  # builds the docs and opens every page, on a phone and a computer
npm run model         # checks the rules of a Run, see model/README.md
```

A component is a folder in `registry/` with its source, an `entry.ts` that says what gets installed, a `rules.md` and an `example.tsx`. Every example gets an axe check and a screenshot in both themes without more setup, and the docs page, its Markdown and `llms.txt` are built from the rules, the types and the examples. The skill for coding agents is in `registry/skill`; its list of components is built from the docs. Colours and other values live in `registry/base/tokens.ts`; run `npm run tokens` after changing it. After a change you meant to make to how something looks, run `npx vitest run --update` and look at the new pictures.

## Where things are

- Words: [GLOSSARY.md](GLOSSARY.md)
- Decisions: [docs/adr](docs/adr)
- Test seams: [docs/testing-seams.md](docs/testing-seams.md)
- The approved design: [design](design/README.md)
- The spec and its tickets: this repository's issues
