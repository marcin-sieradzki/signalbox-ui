import { Button } from '@/components/ui/button'
import { toast, Toasts } from '@/components/ui/toast'

/** One with something to do stays. The other goes after six seconds, but not while a person is on it. */
export function TwoMessages() {
  return (
    <>
      <Button onClick={() => void toast({ title: 'Six invites sent', text: 'Team trip has finished.' })}>
        Send invites
      </Button>
      <Button
        onClick={() =>
          void toast({
            title: 'Run held',
            text: 'Nothing happens until you release it.',
            status: 'waiting',
            action: { label: 'Release', onPress: () => {} },
          })
        }
      >
        Hold run
      </Button>
      <Toasts />
    </>
  )
}
