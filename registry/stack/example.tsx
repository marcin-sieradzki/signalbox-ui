import { Button } from '@/components/ui/button'
import { Stack } from '@/components/ui/stack'

/** Down on a phone, side by side from 640 px. */
export function BySize() {
  return (
    <Stack direction={{ base: 'down', sm: 'across' }} gap={3}>
      <Button kind="action">Approve</Button>
      <Button>Hold</Button>
      <Button>Switch way</Button>
    </Stack>
  )
}

/** Things that belong together are closer than things that don't. */
export function TwoSpaces() {
  return (
    <Stack gap={6}>
      <Stack gap={1}>
        <p className="font-text font-medium text-ink">Book Harbour Hotel?</p>
        <p className="font-text text-sm text-ink-quiet">€182 a night, free cancellation until 4 March</p>
      </Stack>
      <Stack direction="across" gap={3} wrap>
        <Button kind="action">Book hotel</Button>
        <Button>Not now</Button>
      </Stack>
    </Stack>
  )
}

/** Still a list for a screen reader and an agent, and the ends stay apart. */
export function AsAList() {
  return (
    <Stack render={<ul />} gap={2} className="w-56 font-text text-sm text-ink">
      <Stack render={<li />} direction="across" justify="between">
        <span>Find dates</span>
        <span className="text-ink-quiet">Done</span>
      </Stack>
      <Stack render={<li />} direction="across" justify="between">
        <span>Book hotel</span>
        <span className="text-ink-quiet">Waiting</span>
      </Stack>
    </Stack>
  )
}
