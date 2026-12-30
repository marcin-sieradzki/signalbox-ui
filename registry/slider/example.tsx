import { Slider } from '@/components/ui/slider'

/** The number stands beside the label, in the form a person thinks of it. */
export function Budget() {
  return (
    <Slider
      name="budget"
      min={80}
      max={320}
      step={10}
      defaultValue={200}
      locale="en"
      format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      help="An agent asks you before it goes over."
    >
      Budget a night
    </Slider>
  )
}
