import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { Slider } from '@/components/ui/slider'

/** The button says what is chosen, so nobody has to open it to know. */
export function Budget() {
  const [budget, setBudget] = useState(200)
  return (
    <Popover label="Budget" trigger={<Button>Budget, €{budget}</Button>}>
      <Slider
        value={budget}
        onValueChange={setBudget}
        min={50}
        max={400}
        step={10}
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
        help="The agent asks you before it goes over."
      >
        Budget a night
      </Slider>
    </Popover>
  )
}
