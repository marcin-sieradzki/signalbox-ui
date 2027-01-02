/** What "Copy prompt" copies: enough for a coding agent to install the system and use it as meant. */
export const prompt = `Add Signalbox UI to this React app. It is a design system written for people and agents, and its components install as source with the shadcn CLI.

1. The app needs React 19, TypeScript and Tailwind CSS 4. If it has no components.json, set it up with: npx shadcn@latest init
2. Install the skill that says how to build with it: npx shadcn@latest add https://signalbox.marcinsieradzki.com/r/skill.json
3. Copy .agents/skills/signalbox-ui/agents-section.md to the end of the app's AGENTS.md or CLAUDE.md. Make an AGENTS.md if there is neither.
4. Read .agents/skills/signalbox-ui/SKILL.md and follow its steps from here on.

Every component is listed in https://signalbox.marcinsieradzki.com/llms.txt. When the set-up is done, ask me which screen to build first.
`
