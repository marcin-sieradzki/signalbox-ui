# signalbox-ui

The tools for [Signalbox UI](https://github.com/marcin-sieradzki/signalbox-ui). Not on npm yet.

```sh
npx signalbox-ui check src
```

`check` reads an app's code and says where it breaks a rule that code can prove: a control an agent can't find, an `allow` that approves for a person, a colour that ignores the theme. Each finding gives the file, the line and what to use instead, and the command ends with 1.

`--strict` also allows only our own values: no `p-[13px]`, no `dark:`, no `red-500`. It is off by default, because an app that installs one component has its own styles. To keep it on, add `"signalbox": { "strict": true }` to `package.json`.

To switch a rule off for one line, say why in a comment above it:

```tsx
{/* signalbox-ignore plain-control: the browser's own form post */}
```

`--exceptions` lists all of those. The same reason again and again usually means the system lacks something.

## For coding agents

```sh
npx signalbox-ui mcp
```

An MCP server over stdio, about the app in the folder it is started in. It only reads, and it calls no network.

- `find_component` gives the closest components for a need, by its words, and a line about each of the others.
- `read_component` gives one: how to install it, its rules, its props and an example.
- `check` runs the check above.

No answer is longer than 8,000 characters. Each says which version of Signalbox UI it describes, and warns when a component in the app is from another. Installing stays with the shadcn CLI.
