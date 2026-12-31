'use client'

import { Button } from '@/components/ui/button'

/** The three kinds side by side, as in an Approval: one action, and the rest quieter. */
export function Kinds() {
  return (
    <>
      <Button kind="action">Approve</Button>
      <Button kind="strong">Send</Button>
      <Button>Hold</Button>
    </>
  )
}

/** Return a Promise, and the button waits for it. A second press does nothing meanwhile. */
export function Working() {
  return (
    <Button
      kind="action"
      pendingAnnouncement="Booking the hotel"
      onClick={() => new Promise((done) => setTimeout(done, 2000))}
    >
      Book hotel
    </Button>
  )
}

/** A button that can't be used stays reachable by keyboard when it can say why. */
export function Unavailable() {
  return (
    <>
      <Button disabled focusableWhenDisabled aria-describedby="why-not">
        Switch way
      </Button>
      <span id="why-not" className="font-text text-sm text-ink-quiet">
        The agent has already started this step
      </span>
    </>
  )
}

/** A link that looks like a button is still a link, and an agent can follow it. */
export function GoingSomewhere() {
  return <Button render={<a href="#trips" />}>See all trips</Button>
}
