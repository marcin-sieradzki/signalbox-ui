import { Log } from '@/components/ui/log'
import type { LogEntry } from '@/lib/signalbox-run'

const log: LogEntry[] = [
  { at: '10:40', by: 'agent', what: 'Found dates that suit all six people' },
  { at: '10:41', by: 'agent', what: 'Compared three hotels' },
  { at: '10:42', by: 'agent', what: 'Asks to book Harbour Hotel' },
  { at: '10:44', by: 'person', what: 'Approved Harbour Hotel' },
]
const run = { name: 'Team trip', log }

/** Everything that happened, newest first. */
export function Everything() {
  return <Log run={run} />
}

/** Only the latest few, beside a Track. */
export function Newest() {
  return <Log run={run} newest={2} person="Anna" />
}

/** Only what the person did. */
export function OnlyYou() {
  return <Log run={run} by="person" />
}

/** A Run that hasn't started says so. */
export function Empty() {
  return <Log run={{ name: 'Weekly report', log: [] }} />
}
