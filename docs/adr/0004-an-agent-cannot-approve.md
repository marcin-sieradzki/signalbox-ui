# An agent can never approve its own Step

Approve carries UI SDK's `data-agent-confirm`, so an agent that tries it is refused unless the app asks a person. UI SDK accepts every unmarked action when an app gives no `allow` callback, and an `allow` that ignores `step.confirm` answers yes for the person, so the rules and the examples always show an `allow` that asks, and the Misuse check flags one that doesn't read `step.confirm`.

Hold is open to agents: stopping is always safe. Release and Switch way are marked like Approve, because both let work go on in a way a person may have stopped.

This guards the page, not the work. The server that runs the agent must check approval too, and the docs say so.
