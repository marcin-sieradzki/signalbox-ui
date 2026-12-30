# Rules sit beside each component, and docs are generated

A rule goes in the strictest place that can hold it: first the component's types and behaviour, then the Misuse check, then words. Each component has a short usage rules file that installs with it. Every "don't" names what to use instead and why, and each file ends by telling the agent to stop and say so if nothing fits. Patterns (toast, banner or dialog), motion and copy have one rules file each. A short `AGENTS.md` section points to them.

Each rule has an Id, `component/what-it-asks`, so that a finding, a review or an agent can name exactly one. The words of a rule may change; its Id stays, and a rule with another meaning gets a new one.

Props come from the types and examples are compiled and tested, so the docs site, the Markdown pages, `llms.txt`, the skill and the MCP server are all built from the same source. Nobody types a prop table by hand. Because the rules are copied with the code, an app always holds the rules for the version it has.
