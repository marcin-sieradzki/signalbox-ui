import { Badge } from '@/components/ui/badge'

/** Six shapes, which differ without their colour. The word is yours. */
export function EveryStatus() {
  return (
    <>
      <Badge status="planned">Invited</Badge>
      <Badge status="running">Running</Badge>
      <Badge status="waiting">Needs you</Badge>
      <Badge status="done">Joined</Badge>
      <Badge status="skipped">Skipped</Badge>
      <Badge status="failed">Failed</Badge>
    </>
  )
}
