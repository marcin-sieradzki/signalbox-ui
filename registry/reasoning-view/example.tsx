import { ReasoningView } from '@/components/ui/reasoning-view'

/** The choice is in the open. How it was made is one press away. */
export function Hotel() {
  return (
    <div className="w-full max-w-xl font-text text-base text-ink">
      <p>I would book Harbour Hotel, at €546 each.</p>
      <ReasoningView label="How the agent chose the hotel">
        Three hotels had six free rooms. Harbour Hotel is the closest and can be cancelled. Garden Hotel costs less but
        is 12 minutes further by metro.
      </ReasoningView>
    </div>
  )
}
