import { Tabs } from '@/components/ui/tabs'

/** The first tab is open unless you say otherwise. */
export function TripDetails() {
  return (
    <Tabs
      label="Team trip"
      className="w-full"
      tabs={[
        { value: 'plan', label: 'Plan', content: '9 to 12 March, six people.' },
        { value: 'costs', label: 'Costs', content: '€546 a person, hotel and train.' },
        { value: 'people', label: 'People', content: 'Anna and Jonas have joined.' },
      ]}
    />
  )
}
