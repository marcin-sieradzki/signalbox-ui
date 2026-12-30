import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose } from '@/components/ui/drawer'

/** It comes from the end of the line, and the page stays in sight behind it. */
export function HotelDetails() {
  return (
    <Drawer
      trigger={<Button>Open details</Button>}
      title="Harbour Hotel"
      description="€182 a night. Free cancellation until 4 March. Six rooms, breakfast included."
      actions={<DrawerClose kind="action">Choose this hotel</DrawerClose>}
    />
  )
}
