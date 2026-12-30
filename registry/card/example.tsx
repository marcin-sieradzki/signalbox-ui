import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

/** One thing, its state, and one or two things to do. */
export function Trip() {
  return (
    <Card
      title="Team trip"
      level={2}
      className="w-full max-w-sm"
      actions={
        <>
          <Button kind="strong">Open</Button>
          <Button>Share</Button>
        </>
      }
    >
      <p>9 to 12 March, six people. €546 each.</p>
      <Badge status="waiting">Needs you</Badge>
    </Card>
  )
}
