# UI SDK, pinned to one exact version

Behaviour comes from `@ui-sdk/react` and `@ui-sdk/core`, both at exactly `0.1.0-beta.26` to start. We chose it over Base UI for the Agent bridge: an agent reads and works the same controls a person uses. UI SDK is still in beta, has no 1.0 date and changes defaults between releases, so a caret range would break people's apps.

The version moves in a pull request of its own, never inside a feature, and the Entries, docs and tests move with it. Combobox sets `autoHighlight` itself, because the default is due to change. Avoid nested modals: a parent dialog may stay clickable under its child (vercel-labs/ui#1047). We don't build on parts UI SDK marks experimental; if a piece needs one, say so in its usage rules.

npm saves a plain version with a caret (`^0.1.0-beta.26`), which lets the next beta in, and the shadcn CLI has no way to stop it. So the Base asks for `0.1.0-beta.26||0.1.0-beta.26`: npm saves a range exactly as written, and this one holds a single version.
