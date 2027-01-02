'use client'

import { useState } from 'react'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { Stack } from '@/components/ui/stack'
import { cn } from '@/lib/signalbox'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
/** Sample numbers: how many visits, in tens for the month and hundreds for the year. */
const spans = {
  week: { label: 'Week', visits: [9, 15, 12, 21, 18, 6, 3] },
  month: { label: 'Month', visits: [18, 12, 21, 15, 24, 9, 6] },
  year: { label: 'Year', visits: [6, 9, 15, 18, 12, 21, 24] },
}

/** Three dots in a row, one for each visit. */
export function DotChart() {
  const [span, setSpan] = useState<keyof typeof spans>('week')
  const { visits } = spans[span]
  const most = Math.max(...visits)
  return (
    <Stack gap={4}>
      <SegmentedControl
        aria-label="Visits by day, for the last"
        value={span}
        onValueChange={(next) => setSpan(next as keyof typeof spans)}
        options={Object.entries(spans).map(([value, { label }]) => ({ value, label }))}
      />
      <Stack render={<ol />} direction="across" gap={2} align="end" className="h-44">
        {visits.map((count, day) => (
          <Stack key={day} render={<li />} gap={2} align="center" className="flex-1">
            <span
              aria-hidden="true"
              className={cn(
                'w-9 transition-all duration-500 ease-settle motion-reduce:transition-none',
                count === most ? 'text-live' : 'text-ink',
              )}
              style={{ height: `${count / 4}rem`, ...dots }}
            />
            <span aria-hidden="true" className="font-code text-xs text-ink-quiet">
              {days[day]?.[0]}
            </span>
            <span className="sr-only">
              {days[day]}: {count}
            </span>
          </Stack>
        ))}
      </Stack>
      <p className="text-ink-quiet">Sample numbers.</p>
    </Stack>
  )
}

const dots = {
  backgroundImage: 'radial-gradient(circle, currentColor 0.22rem, transparent 0.25rem)',
  backgroundSize: '0.75rem 0.75rem',
  backgroundPosition: 'center bottom',
}
