import { Grid } from '@/components/ui/grid'

const stops = ['Find dates', 'Compare hotels', 'Book hotel', 'Send invites', 'Collect answers']

/** One column on a phone, two from 640 px and three from 1024 px. */
export function Cards() {
  return (
    <Grid render={<ul />} columns={{ base: 1, sm: 2, lg: 3 }} gap={3} className="w-full">
      {stops.map((stop) => (
        <li
          key={stop}
          className="rounded-panel border border-line bg-panel p-4 font-text text-sm font-semibold text-ink"
        >
          {stop}
        </li>
      ))}
    </Grid>
  )
}

/** The week lines up however wide the numbers are. */
export function Week() {
  return (
    <Grid columns={7} gap={1} className="w-full font-code text-sm text-ink">
      {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su', 1, 2, 3, 4, 5, 6, 7].map((day) => (
        <span key={day} className="text-center">
          {day}
        </span>
      ))}
    </Grid>
  )
}
