# One npm package for the tools

`signalbox-ui` on npm holds two commands: `check` (the Misuse check) and `mcp` (the MCP server, over stdio). One package means one version to match against an app's Entries and one thing to install.

The MCP server has few tools: find the right component for a need, read one component's rules and examples, and run the Misuse check. Installing stays with shadcn's own MCP server and CLI. Every answer has a size cap, because Perron's server once returned a whole document for a two-word search. A hosted HTTP server was left out of the first release: it would serve docs for the newest version, not the one in the app.
