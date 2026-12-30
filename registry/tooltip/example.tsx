import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'

/** Rest on the button, or reach it with Tab. */
export function OpenLog() {
  return (
    <Tooltip label="Open log">
      <Button className="size-11 px-0">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 4H11M2 8H14M2 12H9" className="stroke-current stroke-2" />
        </svg>
      </Button>
    </Tooltip>
  )
}
