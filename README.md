# Signalbox UI

A React design system for apps where people and agents work the same controls. An agent's work shows as a Run on a Track, and a person can hold it, approve it or send it another way. Built on Vercel's UI SDK, in the spirit of [Perron](https://perron.marcinsieradzki.com).

**Status: planned.** Nothing is built yet. It will live at signalbox.marcinsieradzki.com.

## What it will hold

- **The Track set:** Board, Track, Stop, Signal, Branch and Log.
- **Core components:** 30 everyday pieces, from Button to Date Picker.
- **Layout:** Stack and Grid, with fixed spacing choices.
- **Chat:** message list, composer, tool call and reasoning view, sharing a Run with the Track.
- **The agent kit:** usage rules and tested examples beside every component, a misuse check, a skill, an MCP server and a public before-and-after test.

Install is through the shadcn CLI, so the styled source lands in your app and is yours to change. UI SDK stays an npm dependency at an exact version.

## Where things are

- Words: [GLOSSARY.md](GLOSSARY.md)
- Decisions: [docs/adr](docs/adr)
- Test seams: [docs/testing-seams.md](docs/testing-seams.md)
- The approved design: [design](design/README.md)
- The spec and its tickets: this repository's issues
