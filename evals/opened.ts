/** What a run opened, read from its transcript. A call that was refused or failed opened nothing.
 * Says whether the kit was found, not whether it was followed. */
export type Opened = {
  /** The reply in which it first opened the skill. Claude Code's own count of turns is higher: it counts calls too. */
  skill: number | null
  /** The reply with its first change to a file. */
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
  message?: { id?: string; content?: string | Part[] }
}
type Part = {
  type: string
  id?: string
  name?: string
  input?: Record<string, unknown>
  tool_use_id?: string
  is_error?: boolean
}

export function readOpened(transcript: string): Opened {
  const opened: Opened = { skill: null, firstEdit: null, rules: [], server: 0, check: 0 }
  const replies = new Set<string>()
  const rules = new Set<string>()
  const lines = transcript
    .split('\n')
    .filter(Boolean)
    .map((text) => JSON.parse(text) as Line)
  const parts = lines.flatMap(({ message }) => (Array.isArray(message?.content) ? message.content : []))
  const failed = new Set(parts.filter((part) => part.is_error).map((part) => part.tool_use_id))
  for (const [at, { type, message }] of lines.entries()) {
    if (type !== 'assistant' || !Array.isArray(message?.content)) continue
    replies.add(message.id ?? String(at))
    for (const { type: kind, id, name = '', input } of message.content) {
      if (kind !== 'tool_use' || (id && failed.has(id))) continue
      const given = JSON.stringify(input)
      // Finding a file's name in a search is not opening it.
      const reads = name === 'Read' || name === 'Bash'
      if ((name === 'Skill' && /signalbox-ui/.test(given)) || (reads && /signalbox-ui\/SKILL\.md/.test(given)))
        opened.skill ??= replies.size
      if (/^(Edit|Write|MultiEdit)$/.test(name)) opened.firstEdit ??= replies.size
      if (reads) for (const [, rule] of given.matchAll(/([\w-]+)\.rules\.md/g)) rules.add(rule!)
      if (name.startsWith('mcp__signalbox-ui__')) opened.server += 1
      if (name === 'Bash' && /misuse|signalbox-ui check/.test(given)) opened.check += 1
    }
  }
  return { ...opened, rules: [...rules].sort() }
}
