/** What "Copy prompt" copies: enough for a coding agent to install the system and use it as meant. */
export const prompt = `Add Signalbox UI to this React app. It is a design system whose components install as source with the shadcn CLI.

1. Read https://signalbox.marcinsieradzki.com/llms.txt. It lists every component, with a link to its props, examples and usage rules.
2. The app needs React 19, TypeScript and Tailwind CSS 4. If it has no components.json, set it up with: npx shadcn@latest init
3. Install a component by its name, for example: npx shadcn@latest add https://signalbox.marcinsieradzki.com/r/board.json
   What it needs comes with it: the tokens, the typefaces and the components it is made of.
4. Each component lands with its rules beside it, such as board.rules.md next to board.tsx. Read them before you use it.
5. Build with these components and their tokens. Don't make up colours or spacing.
6. A person decides, not an agent. Never remove data-agent-confirm from a control, and check every approval on the server too.

Start by adding the Board, with the example from its page, on a page of its own. Then ask me what to build next.
`
