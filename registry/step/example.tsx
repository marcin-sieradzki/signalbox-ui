import { Grid } from '@/components/ui/grid'
import { Step } from '@/components/ui/step'

/** Each state has its own shape and word, so none depends on its colour. */
export function EveryState() {
  return (
    <Grid render={<ul />} columns={{ base: 2, sm: 3 }} gap={6}>
      {(
        [
          { name: 'Send invites', state: 'planned' },
          { name: 'Draft replies', state: 'running', note: '3 need a look' },
          { name: 'Harbour Hotel', state: 'waiting', note: '€182 a night' },
          { name: 'Find dates', state: 'done' },
          { name: 'Garden Hotel', state: 'skipped' },
          { name: 'Pay the refund', state: 'failed', note: 'The bank said no' },
        ] as const
      ).map((step) => (
        <li key={step.name}>
          <Step step={step} />
        </li>
      ))}
    </Grid>
  )
}

/** A more exact word, for a Step the Run is held before. */
export function OwnWord() {
  return <Step step={{ name: 'Pay the refund', state: 'planned' }} word="Held by you since 10:12" />
}
