'use client'

import { StatusShape } from '@/components/ui/badge'
import { Approval, useStay, type ApprovalProps } from '@/components/ui/approval'
import { Stack } from '@/components/ui/stack'
import { readStep, stateWords } from '@/components/ui/step'
import { cn } from '@/lib/signalbox'
import { currentStep, stepsOf, type Run, type Step } from '@/lib/signalbox-run'

export type ToolCallProps = {
  /** The tool, as the agent calls it: "book_hotel". */
  name: string
  /** What the agent gives the tool. All of it shows, because it is what a person agrees to. */
  input?: Record<string, unknown>
  /** The Run it belongs to. It then shows what the Run says, and a person can answer it here. */
  run?: Run
  /** With a Run: the id of the Step where the tool is used. */
  step?: string
  /** With a Run: gets each press. Give it the same function as the Approval beside the Ring. */
  onPress?: ApprovalProps['onPress']
  /** Without a Run: how far it is. */
  state?: Step['state']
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
  step: id,
  onPress,
  state = 'planned',
  note,
  place = 'the chat',
  className,
}: ToolCallProps) {
  // An agent can call the tool before its Run has been sent. It then reads as planned.
  const step = run && stepsOf(run).find((one) => one.id === id)
  const shown = run && step ? readStep(run, step) : { step: { state, note }, word: stateWords[state] }
  const isCurrent = run && step && step === currentStep(run)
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
        <span className="font-code font-medium wrap-anywhere">{name}</span>
        <span className="inline-flex items-center gap-2 font-medium">
          <StatusShape status={shown.step.state} />
          {shown.word}
        </span>
      </Stack>
      {(entries.length > 0 || isCurrent || shown.step.note) && (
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
            <Approval compact place={place} run={run} onPress={onPress} />
          ) : (
            shown.step.note && <p className="text-ink-quiet">{shown.step.note}</p>
          )}
        </Stack>
      )}
    </div>
  )
}
