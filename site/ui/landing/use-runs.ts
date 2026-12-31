'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import type { ApprovalPress } from '@/components/ui/approval'
import { act, runState, type Action, type Run } from '@/lib/signalbox-run'

import { again, firstLimits, nextMove, opening, timeAfter, type Limits, type RunId } from './script'

const lessMotion = '(prefers-reduced-motion: reduce)'
const listen = (changed: () => void) => {
  const query = matchMedia(lessMotion)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

/** The Runs of the page and the agents that work them. `onFinished` runs when the trip is done. */
export function useRuns(onFinished: (trip: Run) => void) {
  const [runs, setRuns] = useState(opening)
  const [limits, setLimits] = useState(firstLimits)
  /** Runs a person has pressed something for. Those go on even while the others stand still. */
  const [asked, setAsked] = useState<RunId[]>([])
  const [chosen, setPlaying] = useState<boolean>()
  const still = useSyncExternalStore(
    listen,
    () => matchMedia(lessMotion).matches,
    () => true,
  )
  const playing = chosen ?? !still

  // A press has to know at once whether it was refused, so the newest Runs are kept outside of React too.
  const newest = useRef(runs)
  const opened = useRef(0)
  const set = (next: Record<RunId, Run>) => {
    newest.current = next
    setRuns(next)
  }
  const change = (id: RunId, action: object) => {
    const outcome = act(newest.current[id], { ...action, at: timeAfter(Date.now() - opened.current) } as Action)
    set({ ...newest.current, [id]: outcome.run })
    if (id === 'trip' && outcome.ok && runState(outcome.run) === 'finished') onFinished(outcome.run)
    return outcome.ok ? undefined : outcome.reason
  }
  useEffect(() => {
    opened.current = Date.now()
  }, [])

  const goes = (id: RunId) => playing || asked.includes(id)
  useAgent(runs.report, limits, goes('report'), (action) => change('report', action))
  useAgent(runs.trip, limits, goes('trip'), (action) => change('trip', action))
  useAgent(runs.refund, limits, goes('refund'), (action) => change('refund', action))

  return {
    runs,
    limits,
    playing,
    press: (what: ApprovalPress, run: Run) => {
      const id = run.id as RunId
      const refused = change(id, what)
      if (!refused) setAsked((before) => [...before, id])
      return refused
    },
    pause: () => {
      setPlaying(!playing)
      if (playing) setAsked([])
    },
    startAgain: (read: Limits) => {
      opened.current = Date.now()
      setLimits(read)
      setAsked(['trip'])
      set(again(read))
    },
  }
}

/** Does the next step of one Run after a while. */
function useAgent(run: Run, limits: Limits, goes: boolean, move: (action: object) => unknown) {
  const latest = useRef(move)
  useEffect(() => {
    latest.current = move
  })
  useEffect(() => {
    const next = goes ? nextMove(run, limits) : undefined
    if (!next) return
    const timer = setTimeout(() => latest.current(next.action), next.after)
    return () => clearTimeout(timer)
  }, [run, limits, goes])
}
