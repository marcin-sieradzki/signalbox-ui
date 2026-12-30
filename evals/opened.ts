/** What a run opened, read from its transcript. Says whether the kit was found, not whether it was followed. */
export type Opened = {
  /** The turn in which it first opened the skill. */
  skill: number | null
  /** The turn of its first change to a file. */
  firstEdit: number | null
  /** Usage rules it read, by component. */
  rules: string[]
  /** How often it asked the MCP server. */
  server: number
  /** How often it ran the Misuse check. */
  check: number
}

type Line = {
  type: string
  message?: { id?: string; content?: string | { type: string; name?: string; input?: Record<string, unknown> }[] }
}

export function readOpened(transcript: string): Opened {
  const opened: Opened = { skill: null, firstEdit: null, rules: [], server: 0, check: 0 }
  const turns = new Set<string>()
  const rules = new Set<string>()
  for (const text of transcript.split('\n').filter(Boolean)) {
    const { type, message } = JSON.parse(text) as Line
    if (type !== 'assistant' || !Array.isArray(message?.content)) continue
    turns.add(message.id ?? text)
    for (const { type: kind, name = '', input } of message.content) {
      if (kind !== 'tool_use') continue
      const given = JSON.stringify(input)
      // Finding a file's name in a search is not opening it.
      const reads = name === 'Read' || name === 'Bash'
      if ((name === 'Skill' && /signalbox-ui/.test(given)) || (reads && /signalbox-ui\/SKILL\.md/.test(given)))
        opened.skill ??= turns.size
      if (/^(Edit|Write|MultiEdit)$/.test(name)) opened.firstEdit ??= turns.size
      if (reads) for (const [, rule] of given.matchAll(/([\w-]+)\.rules\.md/g)) rules.add(rule!)
      if (name.startsWith('mcp__signalbox-ui__')) opened.server += 1
      if (name === 'Bash' && /misuse|signalbox-ui check/.test(given)) opened.check += 1
    }
  }
  return { ...opened, rules: [...rules].sort() }
}
