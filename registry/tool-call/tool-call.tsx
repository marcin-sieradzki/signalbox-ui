'use client'

import { StatusShape } from '@/components/ui/badge'
import { Signal, useStay, type SignalProps } from '@/components/ui/signal'
import { Stack } from '@/components/ui/stack'
import { readStop, stateWords } from '@/components/ui/stop'
import { cn } from '@/lib/signalbox'
import { currentStop, stopsOf, type Run, type Stop } from '@/lib/signalbox-run'

export type ToolCallProps = {
  /** The tool, as the agent calls it: "book_hotel". */
  name: string
  /** What the agent gives the tool. All of it shows, because it is what a person agrees to. */
  input?: Record<string, unknown>
  /** The Run it belongs to. It then shows what the Run says, and a person can answer it here. */
  run?: Run
  /** With a Run: the id of the Stop where the tool is used. */
  stop?: string
  /** With a Run: gets each press. Give it the same function as the Signal beside the Track. */
  onPress?: SignalProps['onPress']
  /** Without a Run: how far it is. */
  state?: Stop['state']
  /** Without a Run: one line about how it went, such as "14 messages". */
  note?: string
  /** Where it is, for the names of its buttons. */
  place?: string
  /** Classes to add. */
  className?: string
}

/** One thing the agent does with a tool, shown in a chat: what it gives the tool, and how far it is. */
export function ToolCall({
  name,
  input = {},
  run,
  stop: id,
  onPress,
  state = 'planned',
  note,
  place = 'the chat',
  className,
}: ToolCallProps) {
  // An agent can call the tool before its Run has been sent. It then reads as planned.
  const stop = run && stopsOf(run).find((one) => one.id === id)
  const shown = run && stop ? readStop(run, stop) : { stop: { state, note }, word: stateWords[state] }
  const isCurrent = run && stop && stop === currentStop(run)
  const stay = useStay(!isCurrent)
  const entries = Object.entries(input)
  return (
    <div
      {...stay}
      role="group"
      aria-label={run ? `${name}, ${run.name}` : name}
      className={cn(
        'min-w-0 overflow-hidden rounded-panel border border-line bg-panel font-text text-sm text-ink',
        'outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
    >
      <Stack direction="across" gap={3} justify="between" wrap className="bg-well px-4 py-3">
        <span className="font-code font-semibold wrap-anywhere">{name}</span>
        <span className="inline-flex items-center gap-2 font-semibold">
          <StatusShape status={shown.stop.state} />
          {shown.word}
        </span>
      </Stack>
      {(entries.length > 0 || isCurrent || shown.stop.note) && (
        <Stack gap={4} className="p-4">
          {entries.length > 0 && (
            <Stack render={<dl />} gap={1}>
              {entries.map(([key, value]) => (
                <Stack key={key} direction="across" gap={3}>
                  <dt className="w-24 shrink-0 font-code text-ink-quiet wrap-anywhere">{key}</dt>
                  <dd className="min-w-0 wrap-anywhere whitespace-pre-wrap">
                    {typeof value === 'string' ? value : JSON.stringify(value)}
                  </dd>
                </Stack>
              ))}
            </Stack>
          )}
          {isCurrent && onPress ? (
            <Signal compact place={place} run={run} onPress={onPress} />
          ) : (
            shown.stop.note && <p className="text-ink-quiet">{shown.stop.note}</p>
          )}
        </Stack>
      )}
    </div>
  )
}
