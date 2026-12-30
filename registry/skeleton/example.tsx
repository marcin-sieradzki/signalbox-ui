import { Skeleton } from '@/components/ui/skeleton'

/** As many rows as will come, if you know it. */
export function Rows() {
  return <Skeleton label="Loading the runs" />
}

/** For a paragraph. */
export function Text() {
  return <Skeleton label="Loading the summary" shape="text" />
}
