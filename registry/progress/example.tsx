import { Progress } from '@/components/ui/progress'

/** The number stands beside the name. */
export function Counted() {
  return <Progress value={40}>Sending invites</Progress>
}

/** Without a number it only says that work goes on. */
export function Unknown() {
  return <Progress value={null}>Asking the hotel</Progress>
}
