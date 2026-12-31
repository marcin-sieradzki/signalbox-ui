import type { HTMLAttributes } from 'react'

import { StatusShape } from '@/components/ui/badge'
import { cn } from '@/lib/signalbox'
import { currentStep, waysToSwitch, type Run, type Step as RunStep } from '@/lib/signalbox-run'

type State = RunStep['state']

export const stateWords: Record<State, string> = {
  planned: 'Planned',
  running: 'Running',
  waiting: 'Needs you',
  done: 'Done',
  skipped: 'Skipped',
  failed: 'Failed',
}

export type StepProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'className' | 'children'> & {
  /** The Step to show, from a Run. */
  step: Pick<RunStep, 'name' | 'state' | 'note'>
  /** Says something more exact than the state's own word, such as "Held". It is never left out. */
  word?: string
  /** Leaves the name out where it stands next to this already, such as in a table with a column for it. */
  hideName?: boolean
  /** Classes to add. */
  className?: string
}

/** How a Step reads in its Run. The Ring and the Tool call both ask here, so they say the same. */
export function readStep(run: Run, step: RunStep): { step: RunStep; word: string } {
  // A way the Run left but can come back to is as open as one it never took.
  if (waysToSwitch(run).some((branch) => branch.steps.includes(step))) {
    return { step: { ...step, state: 'planned' }, word: 'Another way' }
  }
  const isHeld = run.hold && step === currentStep(run) && (step.state === 'planned' || step.state === 'waiting')
  return { step, word: isHeld ? 'Held' : stateWords[step.state] }
}

/** One step of a Run: its name, and its state as a shape and a word. */
export function Step({ step, word, hideName, className, ...props }: StepProps) {
  return (
    <span className={cn('block font-text text-sm text-ink', className)} {...props}>
      {!hideName && <span className="block font-medium">{step.name}</span>}
      <span className="inline-flex items-center gap-1.5 text-ink-quiet">
        <StatusShape status={step.state} />
        {word ?? stateWords[step.state]}
      </span>
      {step.note && <span className="block text-ink-quiet">{step.note}</span>}
    </span>
  )
}
